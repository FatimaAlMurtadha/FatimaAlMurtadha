/**
 * Downloadable certificates and documents.
 *
 * Files live in `public/files/` so their URLs stay stable across builds
 * (they may be shared directly). A test checks that every path exists.
 * Labels and headings are translated in the locale files under `documents`.
 */

export type DocumentCardId = "cv" | "recommendations" | "sweden" | "yemen";

export type DocumentGroupId =
  | "sweden-recognition"
  | "sweden-languages"
  | "sweden-request"
  | "yemen-experience"
  | "yemen-languages"
  | "yemen-request";

export type DocumentFileId =
  | "cv-english"
  | "cv-swedish"
  | "recommendation-english"
  | "recommendation-arabic"
  | "recognition-university"
  | "recognition-high-school"
  | "swedish-sva3"
  | "english-6"
  | "cambridge-english"
  | "cambridge-arabic"
  | "arabic-academic";

export interface DocumentFile {
  id: DocumentFileId;
  /** Path relative to `public/`. */
  path: string;
  format: "PDF" | "JPG";
}

/** A titled group inside a card: either files, or a "request by email" action. */
export type DocumentGroup =
  | { kind: "files"; id: DocumentGroupId; files: readonly DocumentFile[] }
  | { kind: "request"; id: DocumentGroupId };

/** A card either lists files directly or contains titled groups. */
export type DocumentCard =
  | { kind: "file-list"; id: DocumentCardId; files: readonly DocumentFile[] }
  | { kind: "grouped"; id: DocumentCardId; groups: readonly DocumentGroup[] };

export const DOCUMENT_CARDS: readonly DocumentCard[] = [
  {
    kind: "file-list",
    id: "cv",
    files: [
      { id: "cv-english", path: "files/Fatima-Al-Murtadha-EnglishCV-Resume..pdf", format: "PDF" },
      { id: "cv-swedish", path: "files/Fatima-Al-Murtadha-SvenskaCV-Resume.pdf", format: "PDF" },
    ],
  },
  {
    kind: "file-list",
    id: "recommendations",
    files: [
      {
        id: "recommendation-english",
        path: "files/RecommendationLetterENGLISH.pdf",
        format: "PDF",
      },
      { id: "recommendation-arabic", path: "files/RecommendationLetterARABIC.pdf", format: "PDF" },
    ],
  },
  {
    kind: "grouped",
    id: "sweden",
    groups: [
      {
        kind: "files",
        id: "sweden-recognition",
        files: [
          {
            id: "recognition-university",
            path: "files/2 University documents UHR.pdf",
            format: "PDF",
          },
          { id: "recognition-high-school", path: "files/UtlåtandeGymnasiet.pdf", format: "PDF" },
        ],
      },
      {
        kind: "files",
        id: "sweden-languages",
        files: [
          { id: "swedish-sva3", path: "files/SvenskasomAndraSpråkSVA3.pdf", format: "PDF" },
          { id: "english-6", path: "files/English 6.pdf", format: "PDF" },
        ],
      },
      { kind: "request", id: "sweden-request" },
    ],
  },
  {
    kind: "grouped",
    id: "yemen",
    groups: [
      {
        kind: "files",
        id: "yemen-experience",
        files: [
          { id: "cambridge-english", path: "files/CambridgeEnglish.jpg", format: "JPG" },
          { id: "cambridge-arabic", path: "files/CambridgeArabic.pdf", format: "PDF" },
        ],
      },
      {
        kind: "files",
        id: "yemen-languages",
        files: [{ id: "arabic-academic", path: "files/ArabicLanguage.pdf", format: "PDF" }],
      },
      { kind: "request", id: "yemen-request" },
    ],
  },
];
