"use client";

import { useRouter } from "next/navigation";
import Link, { LinkProps } from "next/link";
import React, { ReactNode } from "react";

interface ViewTransitionLinkProps extends LinkProps {
  children: ReactNode;
  className?: string;
  href: string;
}

export function ViewTransitionLink({
  children,
  href,
  onClick,
  ...props
}: ViewTransitionLinkProps & React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  const router = useRouter();

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    // If standard modifier keys are pressed, let the browser handle it (new tab, etc)
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

    // Check if the browser supports View Transitions
    if (!document.startViewTransition) {
      // Fallback for browsers that don't support it
      if (onClick) onClick(e);
      return;
    }

    e.preventDefault();
    if (onClick) onClick(e);

    document.startViewTransition(async () => {
        // Trigger navigation
        router.push(href.toString());
        
        // Short delay to allow the router to start fetching/rendering
        // This is a heuristic; robust solution requires a more complex router wrapper
        // or usage of React.use() / Suspense integration.
        // However, for Next.js App Router without extra libs, this is the standard "easy" way.
        // We assume the page loads relatively fast.
        // If we resolve immediately, the snapshot is taken dealing with the OLD page state
        // and if the new page isn't ready, it might perform the transition early.
        // Actually, startViewTransition expects the callback to update the DOM to the NEW state.
        
        // We return a Promise that resolves when the DOM is assumed to be updated.
        // Since we can't observe the Next.js router completion easily:
        await new Promise(resolve => setTimeout(resolve, 300));
    });
  };

  return (
    <Link {...props} href={href} onClick={handleClick}>
      {children}
    </Link>
  );
}
