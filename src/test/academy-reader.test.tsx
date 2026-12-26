import { act, fireEvent, render, screen } from "@testing-library/react";
import { Link, MemoryRouter, useLocation } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { AcademyContent } from "@/lib/academyContent";
import { ACADEMY_PROGRESS_KEY } from "@/lib/academyProgress";
import Academy from "@/pages/Academy";

const content = vi.hoisted(() => ({
  peek: vi.fn(),
  load: vi.fn<(path: string) => Promise<AcademyContent>>(),
}));
vi.mock("@/lib/academyContent", () => ({ academyContent: content }));

const firstPath = "/academy/ue-cpp-blueprint-devs/01-ue-cpp-environment";
const secondPath = "/academy/ue-cpp-blueprint-devs/02-unreal-codegen";

beforeEach(() => {
  content.peek.mockReset();
  content.load.mockReset();
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
});
afterEach(() => {
  vi.restoreAllMocks();
  localStorage.removeItem(ACADEMY_PROGRESS_KEY);
});

describe("asynchronous Academy reader", () => {
  it("shows a syllabus as lesson plans without advertising zero accessible lessons", async () => {
    content.load.mockResolvedValue({ body: "План встреч", headings: [] });
    const { unmount } = render(<MemoryRouter initialEntries={["/academy/unreal-dedicated-mmo/"]}><Academy /></MemoryRouter>);
    expect(await screen.findByText("занятий в программе")).toBeInTheDocument();
    expect(screen.queryByText("0 / 16")).not.toBeInTheDocument();
    unmount();

    render(<MemoryRouter initialEntries={["/academy/topics/unreal-engine/"]}><Academy /></MemoryRouter>);
    const plans = (await screen.findByText("В программе 16 уроков")).closest("a");
    expect(plans).toHaveAttribute("href", "/academy/unreal-dedicated-mmo/");
    expect(plans).toHaveTextContent("План курса");

    const card = (await screen.findByText("3 доступно · 44 урока в каталоге")).closest("a");
    expect(card).toHaveAttribute("href", "/academy/unreal-fps/");
    expect(card).toHaveTextContent("Черновик программы");
  });

  it("goes to the top without changing the saved reading progress or leaving the lesson", async () => {
    const saved = JSON.stringify({ [firstPath]: { percent: 62, heading: "practice", savedAt: Date.now() } });
    localStorage.setItem(ACADEMY_PROGRESS_KEY, saved);
    let scroll = 1200;
    vi.spyOn(window, "scrollY", "get").mockImplementation(() => scroll);
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(() => ({
      x: 0, y: -scroll, top: -scroll, bottom: 3000 - scroll, left: 0, right: 760,
      width: 760, height: 3000, toJSON: () => ({}),
    }));
    content.load.mockResolvedValue({ body: "## Практика {#practice}", headings: [{ id: "practice", text: "Практика", depth: 2 }] });
    const Location = () => {
      const { pathname, search, hash } = useLocation();
      return <span data-testid="location">{pathname + search + hash}</span>;
    };
    render(<MemoryRouter initialEntries={[`${firstPath}?source=course#practice`]}><Location /><Academy /></MemoryRouter>);
    const top = await screen.findByRole("button", { name: "Наверх" });
    vi.mocked(window.scrollTo).mockImplementation(() => {
      scroll = 0;
      window.dispatchEvent(new Event("scroll"));
    });
    fireEvent.click(top);
    expect(window.scrollTo).toHaveBeenLastCalledWith({ top: 0, behavior: "smooth" });
    expect(screen.getByTestId("location")).toHaveTextContent(`${firstPath}?source=course`);
    expect(screen.getByTestId("location")).not.toHaveTextContent("#practice");
    expect(screen.getByRole("heading", { level: 1 })).toHaveFocus();
    expect(localStorage.getItem(ACADEMY_PROGRESS_KEY)).toBe(saved);
    screen.getAllByRole("progressbar", { name: "Прочитано на странице" }).forEach((bar) => expect(bar).toHaveAttribute("aria-valuenow", "62"));
    const resumeLinks = await screen.findAllByRole("link", { name: "Продолжить с сохранённого раздела · 62%" });
    expect(resumeLinks[0]).toHaveAttribute("href", `${firstPath}/#practice`);
  });

  it("does not advertise a video from a planned video number alone", async () => {
    content.load.mockResolvedValue({ body: "Программа занятия", headings: [] });
    render(<MemoryRouter initialEntries={[firstPath]}><Academy /></MemoryRouter>);
    expect(await screen.findByText("Программа занятия")).toBeInTheDocument();
    expect(screen.queryByText(/^Видео|^С видео$/)).not.toBeInTheDocument();
    expect(screen.getAllByText("Анонс").length).toBeGreaterThan(0);
  });
  it("labels text lessons without pretending they have a video", async () => {
    content.load.mockResolvedValue({ body: "Практика первого урока", headings: [] });
    render(<MemoryRouter initialEntries={["/academy/ai-intro/01-first-steps"]}><Academy /></MemoryRouter>);
    expect(await screen.findByText("Практика первого урока")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1, name: "Знакомимся с нейросетями" })).toBeInTheDocument();
    const availabilityBadges = screen.getAllByText("Урок");
    expect(availabilityBadges.length).toBeGreaterThan(0);
    expect(screen.queryByText(/^Видео/)).not.toBeInTheDocument();
  });
  it("never replaces the current lesson with an older download that finishes late", async () => {
    let finishFirst!: (value: AcademyContent) => void;
    content.load.mockImplementation((path) => path.endsWith("01-ue-cpp-environment.md")
      ? new Promise((resolve) => { finishFirst = resolve; })
      : Promise.resolve({ body: "Текст нового урока", headings: [] }));
    render(<MemoryRouter initialEntries={[firstPath]}>
      <Link to={secondPath}>Открыть другой урок</Link><Academy />
    </MemoryRouter>);
    expect(screen.getByRole("status")).toHaveTextContent("Загрузка материала");
    fireEvent.click(screen.getByRole("link", { name: "Открыть другой урок" }));
    expect(await screen.findByText("Текст нового урока")).toBeInTheDocument();
    await act(async () => finishFirst({ body: "Текст старого урока", headings: [] }));
    expect(screen.queryByText("Текст старого урока")).not.toBeInTheDocument();
  });

  it("lets the visitor retry a failed article without reloading the whole site", async () => {
    content.load.mockRejectedValueOnce(new Error("Offline"))
      .mockResolvedValue({ body: "Восстановленный материал", headings: [] });
    render(<MemoryRouter initialEntries={[firstPath]}><Academy /></MemoryRouter>);
    expect(await screen.findByRole("alert")).toHaveTextContent("Не удалось загрузить материал");
    fireEvent.click(screen.getByRole("button", { name: "Повторить загрузку" }));
    expect(await screen.findByText("Восстановленный материал")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
