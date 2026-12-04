import { motionInitial } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronUp } from "lucide-react";

type ScrollToTopProps = {
  className?: string;
  label?: string;
  onScrollToTop?: () => void;
};

const ScrollToTop = ({ className, label = "Scroll to top", onScrollToTop }: ScrollToTopProps) => {
  const [isVisible, setIsVisible] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Следим за тем, открыто ли модальное окно (через класс на body)
  useEffect(() => {
    const checkModal = () => {
      setIsModalOpen(document.body.classList.contains("modal-open"));
    };

    // Начальная проверка
    checkModal();

    // Наблюдатель за изменениями классов body
    const observer = new MutationObserver(checkModal);
    observer.observe(document.body, { attributes: true, attributeFilter: ["class"] });

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const toggleVisibility = () => {
      setIsVisible(window.scrollY > window.innerHeight * 0.5);
    };

    toggleVisibility();
    window.addEventListener("scroll", toggleVisibility, { passive: true });
    window.addEventListener("resize", toggleVisibility);
    return () => {
      window.removeEventListener("scroll", toggleVisibility);
      window.removeEventListener("resize", toggleVisibility);
    };
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
    
    if (onScrollToTop) {
      onScrollToTop();
    } else if (window.location.hash) {
      window.history.pushState(
        "",
        document.title,
        window.location.pathname + window.location.search
      );
    }
  };

  return (
    <AnimatePresence>
      {isVisible && !isModalOpen && (
        <motion.button
          initial={motionInitial({ opacity: 0, scale: 0.5, y: 20 })}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.5, y: 20 }}
          whileHover={{ scale: 1.1, y: -5 }}
          whileTap={{ scale: 0.9 }}
          type="button"
          onClick={scrollToTop}
          className={cn("fixed bottom-8 right-8 z-50 p-4 rounded-2xl bg-primary/10 border border-primary/20 text-primary backdrop-blur-md shadow-2xl shadow-primary/20 transition-all hover:bg-primary/20 hover:border-primary/40 group", className)}
          aria-label={label}
          title={label}
        >
          <ChevronUp aria-hidden="true" className="w-6 h-6 transition-transform group-hover:-translate-y-0.5" />
          <div className="absolute inset-0 rounded-2xl bg-primary/20 blur-xl opacity-0 group-hover:opacity-100 transition-opacity -z-10" />
        </motion.button>
      )}
    </AnimatePresence>
  );
};

export default ScrollToTop;
