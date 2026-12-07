import App from "./App.tsx";
import { academyLessonRedirects } from "@/constants/academyLessonRedirects";
import { applyDocumentTheme, getThemePreference, resolveAppliedTheme } from "@/lib/theme";
import { installAssetRecovery } from "@/lib/assetRecovery";
import { bootstrapApplication } from "@/lib/bootstrapApplication";
import { loadInitialPage } from "@/lib/appRoutes";
import { studioLocale } from "@/lib/studioLocale";
import "./index.css";

const movedLesson = academyLessonRedirects.get(window.location.pathname.replace(/\/$/, ""));
if (movedLesson) {
  window.history.replaceState(window.history.state, "", movedLesson + "/" + window.location.search + window.location.hash);
}

applyDocumentTheme(resolveAppliedTheme(getThemePreference(), window.location.pathname));
document.documentElement.lang = studioLocale(window.location.pathname);

const rootElement = document.getElementById("root")!;
installAssetRecovery();

void bootstrapApplication(rootElement, async () => (
  <App {...await loadInitialPage(window.location.pathname, { tolerateAcademyContentError: true })} />
));
