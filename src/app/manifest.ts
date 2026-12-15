import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "TECHNORA 4.0 — Tech & Play Festival",
    short_name: "TECHNORA 4.0",
    description:
      "Official web app for TECHNORA 4.0 at SAFI Institute of Advanced Studies, Vazhayur.",
    start_url: "/",
    display: "standalone",
    background_color: "#3c206a",
    theme_color: "#3c206a",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
