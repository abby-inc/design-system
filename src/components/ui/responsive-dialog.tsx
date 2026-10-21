"use client";

import type { ComponentProps } from "react";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

/*
 * Retiré du DS le 21/10 : Dialog est désormais adaptative (feuille du bas sous 640 px), utiliser Dialog.
 * Ce fichier ne garde que des alias pour le proto onboarding, le temps qu'il passe à Dialog. Pas de page de doc.
 */

/** @deprecated Utiliser Dialog (presentation remplace mode). */
export function ResponsiveDialog({
  mode,
  ...props
}: ComponentProps<typeof Dialog> & { mode?: "dialog" | "sheet" }) {
  return <Dialog presentation={mode ?? "auto"} {...props} />;
}

/** @deprecated Utiliser DialogTrigger. */
export const ResponsiveDialogTrigger = DialogTrigger;
/** @deprecated Utiliser DialogClose. */
export const ResponsiveDialogClose = DialogClose;
/** @deprecated Utiliser DialogContent. */
export const ResponsiveDialogContent = DialogContent;
/** @deprecated Utiliser DialogTitle. */
export const ResponsiveDialogTitle = DialogTitle;
/** @deprecated Utiliser DialogDescription. */
export const ResponsiveDialogDescription = DialogDescription;
/** @deprecated Utiliser DialogBody. */
export const ResponsiveDialogBody = DialogBody;
/** @deprecated Utiliser DialogFooter. */
export const ResponsiveDialogFooter = DialogFooter;
