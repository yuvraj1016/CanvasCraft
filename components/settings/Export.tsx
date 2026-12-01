"use client";

import { useState } from "react";
import { exportToPdf } from "@/lib/utils";

import { Button } from "../ui/button";

const Export = () => {
  const [exporting, setExporting] = useState(false);
  const [failed, setFailed] = useState(false);

  async function handleExport() {
    setExporting(true);
    setFailed(false);
    try {
      await exportToPdf();
    } catch {
      setFailed(true);
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className="flex flex-col gap-3 px-5 py-3">
      <h3 className="text-[10px] uppercase">Export</h3>
      <Button
        variant="outline"
        className="w-full border border-primary-grey-100 hover:bg-primary-green hover:text-primary-black"
        onClick={handleExport}
        disabled={exporting}
      >
        {exporting ? "Exporting…" : "Export to PDF"}
      </Button>
      {failed && <p role="alert" className="text-xs text-red-300">Couldn’t export the PDF. Try again.</p>}
    </div>
  );
};

export default Export;
