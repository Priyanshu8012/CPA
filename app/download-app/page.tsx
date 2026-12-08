import AppDownloadBanner from "@/components/AppDownloadBanner";
import PageBanner from "@/components/PageBanner";

export default function DownloadAppPage() {
  return (
    <div>
      <PageBanner
        eyebrow="CPA Android App • v1.0.0"
        title="Download Chitranshu Pharma App"
        description="Fast bulk medicine ordering with live Strip & Box wholesale pricing directly for registered pharmacy counters in Varanasi & Purvanchal."
        breadcrumb="Download App"
      />
      <AppDownloadBanner />
    </div>
  );
}
