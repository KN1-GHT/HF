import {
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useRef } from 'react';
import { TextReveal } from './fx/TextReveal';
import { Reveal } from './Reveal';

const IMAGES = `${import.meta.env.BASE_URL}images/figma`;

export function BrandIntroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const bottleY = useTransform(scrollYProgress, [0, 1], [22, -22]);

  return (
    <section id="brand-story" ref={sectionRef} className="intro-glow relative text-white">
      <img
        src={`${IMAGES}/sprig.webp`}
        alt=""
        width={276}
        height={510}
        loading="lazy"
        className="pointer-events-none absolute bottom-[86px] left-0 hidden w-[92px] xl:block"
      />

      <div className="page-shell relative grid grid-cols-1 items-center gap-8 py-14 lg:min-h-[517px] lg:grid-cols-[1fr_44%] lg:py-0">
        <div className="lg:py-16">
          <h2 className="font-display font-bold">
            <TextReveal
              lines={[
                <span key="intro" className="flex items-end gap-3 text-[22px] leading-tight">
                  Introduction to
                  <svg
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                    className="h-8 w-8 text-sand"
                    fill="currentColor"
                  >
                    <path d="M19 3C11 3 5 9 5 17c0 1.4.2 2.7.6 3.9 1.2.4 2.5.6 3.9.6 8 0 14-6 14-14 0-1.5-.2-3-.5-4.5Zm-9.5 15c2.2-3.5 5.4-6.7 9-9-3.6 2.3-6.8 5.5-9 9Z" />
                  </svg>
                </span>,
                <span key="name" className="block text-[30px] leading-tight text-sand sm:text-[35px]">
                  Himalayan Fragrance
                </span>,
              ]}
            />
          </h2>

          <Reveal delay={0.1} className="mt-5 xl:pl-[53px]">
            <div className="relative max-w-[575px] space-y-6 text-[13.5px] leading-[1.5] font-medium text-white/90">
              <ArrowRight
                className="absolute -top-1 -left-[53px] hidden h-7 w-8 xl:block"
                strokeWidth={1.6}
                aria-hidden="true"
              />
              <p>
                Welcome to <strong>Himalayan Fragrance</strong>, we bridge the gap
                between global luxury and scent enthusiasts across Nepal by
                bringing you genuine fragrances sourced directly from top designer
                houses and niche perfumers around the world.
              </p>
              <p>
                At <strong>Himalayan Fragrance</strong>, we believe that discovering
                your signature scent shouldn’t be limited by geography or bottle
                size. Whether you are exploring our curated full bottles or testing
                rare niche extraits through our precision travel decants, every
                fragrance in our collection is{' '}
                <span className="highlight">100% authentic</span> and carefully
                stored to protect its true integrity. From fresh everyday wear to
                bold, long-lasting evening scents crafted for special moments, we
                help you build a personalized fragrance wardrobe that matches your
                style, season, and story.
              </p>
            </div>
            <p className="mt-7 font-display text-2xl leading-[1.22] font-bold xl:text-[29px]">
              Step into the world of luxury perfumery—
              <br />
              <span className={inView ? 'shimmer-text' : 'text-sand'}>expertly curated</span> for Nepal.
            </p>
          </Reveal>
        </div>

        <motion.img
          src={`${IMAGES}/signature-bottle.webp`}
          alt="Himalayan Fragrance signature bottle in amber glass with a black cap"
          width={1180}
          height={1056}
          loading="lazy"
          decoding="async"
          style={prefersReduced ? undefined : { y: bottleY }}
          className="mx-auto h-auto w-full max-w-[460px] lg:-mt-8 lg:max-w-none"
        />
      </div>
    </section>
  );
}
