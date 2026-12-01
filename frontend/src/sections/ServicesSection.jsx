import { motion, useReducedMotion } from 'framer-motion';
import { Check } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext.jsx';
import { AntigravityCard } from '../components/AntigravityMotion.jsx';
import { SectionHeader } from '../components/SectionHeader.jsx';
import { EmptyState } from '../components/StateViews.jsx';
import { DynamicIcon } from '../utils/iconMap.jsx';
import { staggerContainer, cardEntrance } from '../animations/motionVariants.js';

export const ServicesSection = () => {
  const { data } = usePortfolio();
  const shouldReduceMotion = useReducedMotion();

  const services = data?.services || [];
  const sectionCopy = data?.settings?.sectionCopy;

  return (
    <section id="services" className="bg-[#FFFFFF] py-16 md:py-24 border-b-[3px] border-[#14213D]">
      <div className="pg-container">
        <SectionHeader
          badge="SERVICES"
          title={sectionCopy?.servicesTitle || 'WHAT I DO'}
          subtitle={sectionCopy?.servicesSubtitle}
        />

        {services.length === 0 ? (
          <EmptyState
            title="No services listed yet"
            description="Services configured from the admin panel will be displayed here."
          />
        ) : (
          <motion.div
            variants={staggerContainer}
            initial={shouldReduceMotion ? false : 'hidden'}
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-6"
          >
            {services.map((service, index) => (
              <motion.div
                key={service._id}
                variants={cardEntrance}
                className="flex"
              >
                <AntigravityCard
                  tiltStrength={6}
                  liftY={-7}
                  className="pg-card pg-card-interactive p-6 sm:p-8 flex flex-col justify-between gap-6 w-full"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-4">
                      <div className="w-14 h-14 rounded-[11.2px] bg-[#FFD23F] border-[2.5px] border-[#14213D] shadow-[3px_3px_0_#14213D] flex items-center justify-center text-[#14213D]">
                        <DynamicIcon name={service.icon} className="w-7 h-7" />
                      </div>
                      <span className="font-display text-3xl text-[#14213D]/25">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                    </div>

                    <h3 className="pg-card-heading text-xl text-[#14213D]">{service.title}</h3>
                    <p className="text-sm md:text-base text-[#4A5370] leading-relaxed">
                      {service.description}
                    </p>
                  </div>

                  {service.features && service.features.length > 0 && (
                    <ul className="pt-4 border-t-2 border-[#14213D]/15 grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {service.features.map((feat, fIdx) => (
                        <li
                          key={fIdx}
                          className="flex items-center gap-2 text-sm font-semibold text-[#14213D]"
                        >
                          <span className="w-5 h-5 rounded-[8px] bg-[#FFD23F] border border-[#14213D] flex items-center justify-center shrink-0">
                            <Check className="w-3 h-3 text-[#14213D]" />
                          </span>
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </AntigravityCard>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </section>
  );
};
