import { describe, expect, it } from "vitest";
import { academyLessonRedirects } from "@/constants/academyLessonRedirects";
import { academyCourses, academyTopics } from "@/lib/academy";
import { getAcademyMetadata, getAcademyRoute } from "@/lib/academyRoutes";
import { resolvePageMetadata } from "@/lib/resolvePageMetadata";
import { canonicalUrl, getPageStructuredData } from "@/constants/routeMetadata.js";

describe("Academy route metadata", () => {
  it("gives every published page its own title and description", async () => {
    const paths = ["/academy", ...academyTopics.map((topic) => `/academy/topics/${topic.slug}`),
      ...academyCourses.flatMap((course) => [`/academy/${course.slug}`, ...course.lessons.map((lesson) => `/academy/${course.slug}/${lesson.slug}`)])];
    const metadata = await Promise.all(paths.map(resolvePageMetadata));
    expect(new Set(metadata.map((item) => item.title)).size).toBe(paths.length);
    metadata.forEach((item) => {
      expect(item.description).toBeTruthy();
      expect(item.robots).toBe("index, follow");
    });
    const course = academyCourses[0];
    expect(getAcademyMetadata(`/academy/${course.slug}`).description).toBe(course.description);
    expect(getAcademyMetadata(`/academy/${course.slug}/${course.lessons[0].slug}`).description).toBe(course.lessons[0].meta.description);
  });

  it("uses the lesson number from the syllabus even with a lesson zero", () => {
    expect(getAcademyMetadata("/academy/unreal-for-programmers/00-installation").title).toContain("установка Unreal Engine — урок 0 |");
    expect(getAcademyMetadata("/academy/unreal-for-programmers/04-arkanoid-game-rules").title).toContain("— урок 4 |");
  });

  it("distinguishes announcements, plans and lessons without renaming the article", () => {
    const lesson = getAcademyMetadata("/academy/data-driven-speed-modifiers/01-data-assets-spasli-boloto/");
    expect(lesson.title).toBe("Модификаторы скорости в Blueprint с помощью Data Assets — урок 1 | Unreal Engine");
    expect(lesson.structuredData?.headline).toBe("Data Assets спасли моё болото");
    expect(getAcademyMetadata("/academy/ue-cpp-blueprint-devs/01-ue-cpp-environment/").title)
      .toContain("Unreal Engine C++ — анонс занятия 1 |");
    expect(getAcademyMetadata("/academy/unreal-fps/24-search/").title).toContain("— программа занятия 24 | Unreal Engine");
    expect(getAcademyMetadata("/academy/unreal-fps/02-finish/").title).toContain("— урок 2 | Unreal Engine");
    expect(getAcademyMetadata("/academy/unreal-fps/03-first-shot/").title).toContain("— урок 3 | Unreal Engine");
    expect(getAcademyMetadata("/academy/ai-intro/01-first-steps/").title).toContain("— урок 1 | Absolute Mikhail Academy");
  });

  it("keeps both generations of bookmarks on the same topic after inserting ARPG controls", () => {
    const base = "/academy/unreal-for-programmers/";
    const lessons = academyCourses.find(course => course.slug === "unreal-for-programmers")!.lessons;
    expect(lessons[5].slug).toBe("05-arkanoid-components-bonuses");
    expect(lessons[6].slug).toBe("06-traces-interfaces");
    expect(lessons[7].slug).toBe("07-click-to-move");
    expect(lessons[8].slug).toBe("08-health-damage");
    expect(lessons[35].slug).toBe("35-final-extension");
    for (const [index, lesson] of lessons.entries()) {
      if (index < 6 || index > 35) continue;
      const oldNumbers = index === 6 ? [5] : index === 7 ? [] : [index - 2, index - 1];
      for (const number of oldNumbers) {
        const previous = String(number).padStart(2, "0") + lesson.slug.slice(2);
        expect(academyLessonRedirects.get(base + previous)).toBe(base + lesson.slug);
      }
      const format = lesson.meta.status === "Урок" ? "урок" : "программа занятия";
      expect(getAcademyMetadata(base + lesson.slug).title).toContain(`— ${format} ${index} |`);
    }
  });

  it("resolves trailing slashes and excludes unknown or overlong routes from indexing", () => {
    expect(getAcademyRoute("/academy/ue-cpp-blueprint-devs/").type).toBe("course");
    for (const path of ["/academy/missing", "/academy/topics/missing", "/academy/topics/cpp/extra", "/academy/ue-cpp-blueprint-devs/01-ue-cpp-environment/extra"]) {
      expect(getAcademyRoute(path).type).toBe("notFound");
      expect(getAcademyMetadata(path).robots).toContain("noindex");
      expect(getPageStructuredData(getAcademyMetadata(path))).toBeUndefined();
    }
  });

  it("adds canonical breadcrumbs to home, topics, materials and lessons alongside their schemas", () => {
    const home = { name: "Главная", pathname: "/" };
    const academy = { name: "Academy", pathname: "/academy" };
    const trails = [
      [home, academy],
      ...academyTopics.map((topic) => [home, academy, { name: topic.title, pathname: `/academy/topics/${topic.slug}` }]),
      ...academyCourses.flatMap((course) => {
        const material = { name: course.title, pathname: `/academy/${course.slug}` };
        return [
          [home, academy, material],
          ...course.lessons.map((lesson) => [home, academy, material, { name: lesson.meta.title, pathname: `${material.pathname}/${lesson.slug}` }]),
        ];
      }),
    ];
    for (const trail of trails) {
      const metadata = getAcademyMetadata(`${trail[trail.length - 1].pathname}/`);
      const breadcrumbs = {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: trail.map(({ name, pathname }, index) => ({
          "@type": "ListItem", position: index + 1, name, item: canonicalUrl(pathname),
        })),
      };
      expect(getPageStructuredData(metadata)).toEqual(metadata.structuredData ? [metadata.structuredData, breadcrumbs] : breadcrumbs);
    }
  });

  it("preserves the special privacy page indexing policy", async () => {
    expect((await resolvePageMetadata("/malena/privacy")).robots).toContain("noindex, nofollow, noarchive");
  });
});
