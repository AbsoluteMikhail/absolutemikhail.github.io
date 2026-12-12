import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import Mentoring from "@/pages/Mentoring";
import { mentoringPackages } from "@/content/mentoring";
import { menteeReviews } from "@/content/reviews";

const renderMentoring = () => render(<MemoryRouter initialEntries={["/mentoring/"]}><Mentoring /></MemoryRouter>);

describe("mentoring landing page", () => {
  it("keeps menu anchors local and exposes the same formats and preparation as the portfolio", () => {
    const { container } = renderMentoring();
    const main = within(screen.getByRole("main"));
    expect(main.getByRole("heading", { level: 1 })).toHaveTextContent("Менторинг по Unreal Engine");
    for (const link of container.querySelectorAll<HTMLAnchorElement>('nav a[href^="#"]')) {
      expect(container.querySelector(link.hash)).not.toBeNull();
    }
    for (const pkg of mentoringPackages) {
      expect(main.getByText(pkg.price)).toBeInTheDocument();
      expect(main.getByText(pkg.preparation)).toBeInTheDocument();
      expect(main.getByRole("button", { name: pkg.buttonText })).toBeInTheDocument();
    }
    expect(main.getByRole("link", { name: "Все проекты подопечных" })).toHaveAttribute("href", "/projects/#mentored");
  });

  it("cycles real excerpts together with their authors in both directions", () => {
    const { container } = renderMentoring();
    const region = within(container.querySelector<HTMLElement>("#mentee-reviews")!);
    const previous = region.getByRole("button", { name: "Предыдущий отзыв" });
    const next = region.getByRole("button", { name: "Следующий отзыв" });
    fireEvent.click(previous);
    expect(region.getByText(menteeReviews[menteeReviews.length - 1].name)).toBeInTheDocument();
    for (const review of menteeReviews) {
      fireEvent.click(next);
      expect(region.getByText(review.name)).toBeInTheDocument();
      expect(region.getByText(review.paragraphs[1])).toBeInTheDocument();
    }
  });
});
