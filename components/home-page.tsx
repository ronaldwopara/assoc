import { Navbar } from "@/components/navbar";
import { HeroSection } from "@/components/hero-section";
import { FeaturedPrograms } from "@/components/featured-programs";
import { CommunityActionSection } from "@/components/volunteer-section";
import { AboutSection, GallerySection, SponsorsSection, UpdatesSection } from "@/components/page-sections";
import { VisionVideosSection } from "@/components/vision-videos-section";
import { JoinDeepLink } from "@/components/join-deep-link";
import { FlyerPopup } from "@/components/flyer-popup";
import { getPopupCmsData } from "@/lib/popup-cms";
import type { ProgramContent } from "@/lib/site-content/types";

/** The homepage. On /programs/<slug> it opens with that program's description showing. */
export async function HomePage({ openProgram }: { openProgram?: ProgramContent["area"] } = {}) {
  const popupData = await getPopupCmsData();

  return (
    <>
      <JoinDeepLink />
      <Navbar />
      <main id="main-content" className="site-main">
        <HeroSection />
        <AboutSection />
        <VisionVideosSection />
        <FeaturedPrograms openProgram={openProgram} />
        <CommunityActionSection actionId="membership" />
        <GallerySection />
        <CommunityActionSection actionId="donate" />
        <CommunityActionSection actionId="events" />
        <CommunityActionSection actionId="volunteer" />
        <CommunityActionSection actionId="vendor" />
        <UpdatesSection />
        <CommunityActionSection actionId="contact" />
        <SponsorsSection />
      </main>
      {/* A shared program link shouldn't be covered by the flyer. */}
      {!openProgram && <FlyerPopup popup={popupData} />}
    </>
  );
}
