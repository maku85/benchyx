import type { Metadata } from "next";

// The root shows the default tool (see toolIdFromPathname); the shell lives in the layout.
export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function Home() {
  return <h1 className="sr-only">Benchyx — free online developer tools</h1>;
}
