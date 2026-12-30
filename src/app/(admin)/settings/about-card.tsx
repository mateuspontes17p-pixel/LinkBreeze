import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { version } from "@/lib/version";
import { Card, CardContent } from "@/components/ui/card";


export function AboutCard({ latestVersion }: { latestVersion: string | null }) {
  return <AboutCardContent latestVersion={latestVersion} />;
}

async function AboutCardContent({ latestVersion }: { latestVersion: string | null }) {
  const t = await getTranslations("settings.about");
  // Show the LATEST release version, not the installed instance version —
  // the Data tab's UpdateStatusCard already covers installed-vs-latest detail.
  const displayVersion = latestVersion ?? version;


  return (
    <Card>
      <CardContent className="flex flex-col gap-6">
        {/* Brand block: logo row, name row — centered, logo without background */}
        <div className="flex flex-col items-center gap-3 pt-2 text-center">
          <Image src="/icon-192.png" alt="Inova Link" width={80} height={80} unoptimized className="size-20" />
          <p className="font-heading text-xl font-semibold leading-none">Inova Link</p>
        </div>

        {/* Last row: latest release version, centered */}
        <div className="flex items-center justify-center gap-2">
          <span className="rounded-full border border-border px-2.5 py-0.5 text-xs text-muted-foreground">
            {t("versionLabel")} {displayVersion}
          </span>
          <span className="rounded-full border border-border px-2.5 py-0.5 text-xs text-muted-foreground">MIT</span>
        </div>
      </CardContent>
    </Card>
  );
}
