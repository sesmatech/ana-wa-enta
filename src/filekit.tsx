import React, { createContext, useContext, useId, type ReactNode } from 'react';
import './filekit.css';

// A small stand-in for the four page-kit components this app uses. The app was
// written for the Instinct Files component kit; these versions keep the same
// markup and class names the app's own stylesheet targets, so the source files
// stay exactly as written and the project runs on plain React + Vite.
//
// If you swap in the full kit, point the `@instinct/files` alias in
// vite.config.ts at it and delete this file.

const LocationContext = createContext('/');

export function FileRouter({ children }: { children: ReactNode }) {
    return <LocationContext.Provider value="/">{children}</LocationContext.Provider>;
}

export function useLocation() {
    return { pathname: useContext(LocationContext), search: '', hash: '' };
}

export function useNavigate() {
    return () => undefined;
}

type FileCardProps = React.HTMLAttributes<HTMLElement> & {
    children?: ReactNode;
    lang?: string;
    width?: 'fluid' | 'phone';
};

export function FileCard({ children, className, lang = 'ar', width = 'fluid', ...rest }: FileCardProps) {
    return (
        <main
            dir={lang === 'ar' ? 'rtl' : 'ltr'}
            lang={lang}
            {...rest}
            className={className ? `file-card ${className}` : 'file-card'}
            data-width={width}
        >
            {children}
        </main>
    );
}

export function Group({ label, heading = false, children }: { label: string; heading?: string | boolean; children?: ReactNode }) {
    const id = useId();
    return (
        <section className="file-group" aria-labelledby={id}>
            {typeof heading === 'string' ? (
                <hgroup className="file-group-head">
                    <p className="file-group-label">{label}</p>
                    <h2 id={id} className="file-group-heading">{heading}</h2>
                </hgroup>
            ) : (
                <h2 id={id} className={heading ? 'file-group-heading' : 'file-group-label'}>{label}</h2>
            )}
            {children}
        </section>
    );
}

export function Closing({ children }: { children?: ReactNode }) {
    return <footer className="file-closing">{children}</footer>;
}
