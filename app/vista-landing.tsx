"use client";
import { useEffect } from "react";
import { track } from "@/lib/track";

export default function VistaLanding() {
  useEffect(() => track("landing_view"), []);
  return null;
}
