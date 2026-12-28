"use client";

import {
  useState,
  useRef,
  useEffect,
  useCallback,
  type ComponentProps,
} from "react";
import { Copy, Check, Snowflake } from "lucide-react";
import { Button } from "../ui/button";
import { useHoliday } from "@/components/holiday/holiday-provider";
import { cn } from "@/lib/utils";

type CodeBlockProps = ComponentProps<"pre">;

function extractLanguage(className?: string): string {
  if (!className) return "";
  const match = className.match(/language-([a-z0-9-]+)/i);
  return match ? match[1] : "";
}

export function CodeBlock({ children, ...props }: CodeBlockProps) {
  const { festiveEnabled, mounted } = useHoliday();
  const [copied, setCopied] = useState(false);
  const [{ html, className, title }, setRenderState] = useState<{
    html: string;
    className: string;
    title: string | null;
  }>({ html: "", className: "", title: null });
  const preRef = useRef<HTMLPreElement>(null);
  const resetTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const pre = preRef.current;
    const codeEl = pre?.querySelector("code");
    if (!pre || !codeEl) return;

    const codeText = codeEl.textContent || "";
    const lang = extractLanguage(codeEl.className);
    const nextTitle = codeEl.getAttribute("data-title");
    const nextClassName = codeEl.className || "";
    let cancelled = false;

    if (!lang) {
      setRenderState({ html: "", className: nextClassName, title: nextTitle });
      return;
    }

    void (async () => {
      // Loaded on demand so posts without code blocks never pay for Shiki.
      const { codeToHtml, bundledLanguages } = await import("shiki/bundle/web");
      if (!Object.hasOwn(bundledLanguages, lang)) {
        return null;
      }
      return codeToHtml(codeText, {
        lang: lang as keyof typeof bundledLanguages,
        themes: {
          light: "github-light",
          dark: "github-dark",
        },
        defaultColor: false,
      });
    })()
      .then((highlighted) => {
        if (cancelled) return;
        const parser = new DOMParser();
        const doc = parser.parseFromString(highlighted ?? "", "text/html");
        setRenderState({
          html: doc.querySelector("code")?.innerHTML ?? "",
          className: nextClassName,
          title: nextTitle,
        });
      })
      .catch((error) => {
        if (cancelled) return;
        console.error("Failed to highlight code:", error);
        setRenderState({ html: "", className: nextClassName, title: nextTitle });
      });

    return () => {
      cancelled = true;
    };
  }, [children]);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  const handleCopy = useCallback(async () => {
    const code = preRef.current?.textContent || "";
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
      resetTimerRef.current = window.setTimeout(() => {
        setCopied(false);
        resetTimerRef.current = null;
      }, 2000);
    } catch (error) {
      console.error("Failed to copy code:", error);
    }
  }, []);

  return (
    <div className="group relative rounded-xl overflow-hidden border border-border">
      <pre
        ref={preRef}
        {...props}
        className={cn("p-0! m-0! overflow-x-auto", props.className)}
      >
        {title && (
          <div className="p-3 text-xs font-medium border-b border-border rounded-t-xl bg-muted/50 text-foreground">
            {mounted && festiveEnabled && (
              <Snowflake
                aria-hidden="true"
                className="mr-2 inline size-3.5 align-[-2px] text-muted-foreground"
              />
            )}
            {title}
          </div>
        )}

        <Button
          onClick={handleCopy}
          variant="outline"
          size="icon"
          className={cn(
            "absolute size-8 text-primary cursor-pointer right-3 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity rounded-md border border-border shadow-none",
            title ? "top-13" : "top-3"
          )}
          aria-label="Copy code"
        >
          {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
        </Button>
        {html && (
          <div className="p-3">
            <code
              className={`shiki ${className}`}
              dangerouslySetInnerHTML={{ __html: html }}
            />
          </div>
        )}

        {!html && <div className="p-4">{children}</div>}
      </pre>
    </div>
  );
}

