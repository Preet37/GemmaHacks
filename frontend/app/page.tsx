import Hero from "@/components/site/Hero";
import Ticker from "@/components/site/Ticker";
import VideoTheater from "@/components/site/VideoTheater";
import TrackCards from "@/components/site/TrackCards";
import TutorReplay from "@/components/site/TutorReplay";
import HowItWorks from "@/components/site/HowItWorks";
import QuizPlayground from "@/components/site/QuizPlayground";
import ConceptMapExplorer from "@/components/site/ConceptMapExplorer";
import ArchitectureToggle from "@/components/site/ArchitectureToggle";
import StatsBand from "@/components/site/StatsBand";
import SiteFooter from "@/components/site/SiteFooter";
import SectionHeading from "@/components/site/SectionHeading";
import WaveDivider from "@/components/site/WaveDivider";

export default function Home() {
  return (
    <div className="flex flex-col">
      <Hero />
      <Ticker />

      <section id="video" className="scroll-mt-24 px-6 py-28">
        <SectionHeading
          kicker="the demo"
          title="Watch it think,"
          accent="then try it yourself."
          body="A walkthrough of the real interface: ask, watch the tools fire, and turn the answer into a quiz."
        />
        <VideoTheater />
      </section>

      <WaveDivider />

      <section id="tracks" className="scroll-mt-24 bg-ink-1/80 px-6 py-28">
        <SectionHeading
          kicker="three tracks, one model"
          title="Gemma 4 does all of it."
          body="The same model reasons, calls tools, hears audio, and runs on your device. Pick a door."
        />
        <TrackCards />
      </section>

      <section id="tutor" className="scroll-mt-24 px-6 py-28">
        <SectionHeading
          kicker="the agent"
          title="Every tool call, in plain sight."
          body="Pick a question to replay one run of the agent loop, from the first thought to the final answer."
        />
        <TutorReplay />
      </section>

      <WaveDivider flip />

      <section id="how" className="scroll-mt-24 px-6 py-28">
        <HowItWorks />
      </section>

      <section id="quiz" className="scroll-mt-24 bg-ink-1/80 px-6 py-28">
        <QuizPlayground />
      </section>

      <section id="map" className="scroll-mt-24 px-6 py-28">
        <SectionHeading
          kicker="concept map"
          title="Every idea leads somewhere."
          body="Gemma 4 breaks a topic into its connected concepts. Each node links to real reading and video."
        />
        <ConceptMapExplorer />
      </section>

      <section id="architecture" className="scroll-mt-24 bg-ink-1/80 px-6 py-28">
        <SectionHeading
          kicker="one codebase, two Gemmas"
          title="Swap where Gemma runs."
          body="Pick a provider. The loop, the tools and the interface don't change."
        />
        <ArchitectureToggle />
      </section>

      <section className="px-6 py-24">
        <StatsBand />
      </section>

      <SiteFooter />
    </div>
  );
}
