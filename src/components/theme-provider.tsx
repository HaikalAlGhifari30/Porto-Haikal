"use client";

import React, { createContext, useContext, useEffect, useLayoutEffect, useState } from "react";
import { flushSync } from "react-dom";
import { MotionConfig } from "framer-motion";

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

type Theme = "dark" | "light" | "system";

type ThemeProviderProps = {
    children: React.ReactNode;
    defaultTheme?: Theme;
};

type ThemeProviderState = {
    theme: Theme;
    setTheme: (theme: Theme) => void;
};

const initialState: ThemeProviderState = {
    theme: "light",
    setTheme: () => null,
};

const ThemeProviderContext = createContext<ThemeProviderState>(initialState);

export function ThemeProvider({
    children,
    defaultTheme = "light",
}: ThemeProviderProps) {
    const [theme, setTheme] = useState<Theme>(defaultTheme);

    useIsomorphicLayoutEffect(() => {
        try {
            const stored = localStorage.getItem("ui-theme") as Theme | null;
            if (stored) {
                setTheme(stored);
            } else {
                setTheme(defaultTheme);
            }
        } catch {
            setTheme(defaultTheme);
        }
    }, [defaultTheme]);

    useIsomorphicLayoutEffect(() => {
        const root = window.document.documentElement;
        
        let targetTheme = theme;
        if (theme === "system") {
            try {
                targetTheme = window.matchMedia("(prefers-color-scheme: dark)").matches
                    ? "dark"
                    : "light";
            } catch {
                targetTheme = "light";
            }
        }

        if (!root.classList.contains(targetTheme)) {
            root.classList.remove("light", "dark");
            root.classList.add(targetTheme);
        }
    }, [theme]);

    const value = {
        theme,
        setTheme: (newTheme: Theme) => {
            try {
                localStorage.setItem("ui-theme", newTheme);
            } catch {
                // Ignore storage errors in restricted webviews
            }
            if (!document.startViewTransition) {
                setTheme(newTheme);
            } else {
                try {
                    document.startViewTransition(() => {
                        flushSync(() => {
                            setTheme(newTheme);
                        });
                    });
                } catch (err) {
                    setTheme(newTheme);
                }
            }
        },
    };

    return (
        <ThemeProviderContext.Provider value={value}>
            <MotionConfig reducedMotion="user">
                {children}
            </MotionConfig>
        </ThemeProviderContext.Provider>
    );
}

export const useTheme = () => {
    const context = useContext(ThemeProviderContext);
    if (context === undefined)
        throw new Error("useTheme must be used within a ThemeProvider");
    return context;
};
