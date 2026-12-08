import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { lazy, Suspense, type ComponentType } from "react";
import { Link, MemoryRouter, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import ScrollToHashElement from "@/components/ScrollToHashElement";

const scrollIntoView = vi.fn();

beforeEach(() => {
  scrollIntoView.mockClear();
  Object.defineProperty(Element.prototype, "scrollIntoView", { configurable: true, value: scrollIntoView });
});

afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });

describe("hash navigation", () => {
  it.each(["games", "mentoring", "timeline", "production", "foundation", "workshop"])("preserves the old portfolio anchor %s and its query", async (anchor) => {
    const Location = () => { const location = useLocation(); return <output>{location.pathname + location.search + location.hash}</output>; };
    render(<MemoryRouter initialEntries={[`/?source=bookmark#${anchor}`]}>
      <ScrollToHashElement /><Location />
      <Routes><Route path="/mikhail/" element={<section id={anchor}>Портфолио</section>} /><Route path="/" element={<p>Студия</p>} /></Routes>
    </MemoryRouter>);
    expect(screen.getByRole("status")).toHaveTextContent(`/mikhail/?source=bookmark#${anchor}`);
    await waitFor(() => expect(scrollIntoView).toHaveBeenCalled());
  });
  it("keeps an Academy section in view after images resize and yields to reader input", async () => {
    let resize: (() => void) | undefined;
    const disconnect = vi.fn();
    vi.stubGlobal("ResizeObserver", class {
      constructor(callback: () => void) { resize = callback; }
      observe() {}
      disconnect = disconnect;
    });
    render(<MemoryRouter initialEntries={["/academy/demo#practice"]}>
      <ScrollToHashElement /><article data-academy-reading><h2 id="practice">Практика</h2></article>
    </MemoryRouter>);
    await waitFor(() => expect(scrollIntoView).toHaveBeenCalledTimes(1));
    act(() => resize?.());
    await waitFor(() => expect(scrollIntoView).toHaveBeenCalledWith({ behavior: "instant", block: "start" }));
    act(() => resize?.());
    fireEvent.wheel(window);
    const calls = scrollIntoView.mock.calls.length;
    await act(() => new Promise<void>((resolve) => requestAnimationFrame(() => resolve())));
    expect(disconnect).toHaveBeenCalled();
    expect(scrollIntoView).toHaveBeenCalledTimes(calls);
  });

  it("opens a collapsed chapter before scrolling to its subsection", async () => {
    const { container } = render(<MemoryRouter initialEntries={["/academy/demo#git"]}>
      <ScrollToHashElement />
      <article data-academy-reading>
        <details><summary>Дополнительно</summary>
          <details><summary>Git</summary><h2 id="git">Подраздел</h2></details>
        </details>
      </article>
    </MemoryRouter>);
    await waitFor(() => expect(scrollIntoView).toHaveBeenCalledTimes(1));
    expect(scrollIntoView.mock.instances[0]).toBe(screen.getByText("Подраздел"));
    expect(container.querySelectorAll("details[open]")).toHaveLength(2);
  });

  it("starts a new page at the top when returning from a lesson without an anchor", () => {
    const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    render(<MemoryRouter initialEntries={["/academy/lesson"]}>
      <ScrollToHashElement />
      <Link to="/">На сайт</Link>
    </MemoryRouter>);
    expect(scrollTo).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("link", { name: "На сайт" }));
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, left: 0, behavior: "instant" });
  });

  it("leaves Back navigation without an anchor to the browser", () => {
    const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    const Back = () => {
      const navigate = useNavigate();
      return <button onClick={() => navigate(-1)}>Назад</button>;
    };
    render(<MemoryRouter initialEntries={["/", "/academy"]} initialIndex={1}>
      <ScrollToHashElement /><Back />
    </MemoryRouter>);
    fireEvent.click(screen.getByRole("button", { name: "Назад" }));
    expect(scrollTo).not.toHaveBeenCalled();
  });

  it("waits for a lazy destination to commit before scrolling", async () => {
    let resolvePage!: (module: { default: ComponentType }) => void;
    const Projects = lazy(() => new Promise<{ default: ComponentType }>((resolve) => { resolvePage = resolve; }));

    render(
      <MemoryRouter>
        <ScrollToHashElement />
        <Suspense fallback={<p>Загрузка проектов</p>}>
          <Routes>
            <Route path="/" element={<Link to="/projects#jams">Джемовые проекты</Link>} />
            <Route path="/projects" element={<Projects />} />
          </Routes>
        </Suspense>
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole("link", { name: "Джемовые проекты" }));
    expect(await screen.findByText("Загрузка проектов")).toBeInTheDocument();
    await act(() => new Promise<void>((resolve) => requestAnimationFrame(() => resolve())));
    expect(scrollIntoView).not.toHaveBeenCalled();

    await act(async () => resolvePage({ default: () => <section id="jams">Джемы</section> }));

    await waitFor(() => expect(scrollIntoView).toHaveBeenCalledTimes(1));
    expect(scrollIntoView.mock.instances[0]).toBe(screen.getByText("Джемы"));
  });

  it("decodes the anchor and respects reduced motion", async () => {
    vi.spyOn(window, "matchMedia").mockImplementation((query) => ({
      matches: query === "(prefers-reduced-motion: reduce)",
    } as MediaQueryList));

    render(
      <MemoryRouter initialEntries={["/#%D1%86%D0%B5%D0%BB%D1%8C"]}>
        <ScrollToHashElement />
        <section id="цель">Цель</section>
      </MemoryRouter>,
    );

    await waitFor(() => expect(scrollIntoView).toHaveBeenCalledWith({ behavior: "auto", block: "start" }));
    expect(scrollIntoView.mock.instances[0]).toBe(screen.getByText("Цель"));
  });

  it("stops watching a missing anchor after leaving the route", async () => {
    const { unmount } = render(
      <MemoryRouter initialEntries={["/#late"]}>
        <ScrollToHashElement />
      </MemoryRouter>,
    );
    unmount();
    const target = document.createElement("section");
    target.id = "late";
    document.body.append(target);
    await act(() => new Promise<void>((resolve) => requestAnimationFrame(() => resolve())));
    expect(scrollIntoView).not.toHaveBeenCalled();
    target.remove();
  });
});
