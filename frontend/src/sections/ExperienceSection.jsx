import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Briefcase, GraduationCap, Award, ExternalLink, MapPin, Calendar } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext.jsx';
import { AntigravityCard } from '../components/AntigravityMotion.jsx';
import { SectionHeader } from '../components/SectionHeader.jsx';
import { EmptyState } from '../components/StateViews.jsx';
import { cardEntrance } from '../animations/motionVariants.js';

export const ExperienceSection = () => {
  const { data } = usePortfolio();
  const shouldReduceMotion = useReducedMotion();
  const [activeTab, setActiveTab] = useState('experience');

  const experiences = data?.experiences || [];
  const education = data?.education || [];
  const certifications = data?.certifications || [];
  const sectionCopy = data?.settings?.sectionCopy;

  const tabs = [
    { id: 'experience', label: 'Experience & Leadership', icon: Briefcase, count: experiences.length },
    { id: 'education', label: 'Education', icon: GraduationCap, count: education.length },
    { id: 'certifications', label: 'Certifications', icon: Award, count: certifications.length },
  ];

  return (
    <section id="experience" className="bg-[#FFD23F] py-16 md:py-24 border-b-[3px] border-[#14213D]">
      <div className="pg-container">
        <SectionHeader
          badge="CREDENTIALS"
          title={sectionCopy?.experienceTitle || 'EXPERIENCE & EDUCATION'}
          subtitle={sectionCopy?.experienceSubtitle}
        />

        {/* Tab Switcher */}
        <div className="flex flex-wrap gap-3 mb-10" role="tablist" aria-label="Journey categories">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={`pg-btn ${isActive ? 'pg-btn-primary' : 'pg-btn-surface'}`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
                <span
                  className={`px-2 py-0.5 text-xs rounded-[8px] border border-[#14213D] ${
                    isActive ? 'bg-[#FFD23F] text-[#14213D]' : 'bg-[#FFD23F]/60 text-[#14213D]'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Experience & Leadership Timeline */}
        {activeTab === 'experience' && (
          <div>
            {experiences.length === 0 ? (
              <EmptyState
                title="No experience entries published yet"
                description="Experience, internships, leadership roles, and achievements managed in /admin appear here."
              />
            ) : (
              <div className="relative pl-6 md:pl-8 border-l-[3px] border-[#14213D] space-y-6">
                {experiences.map((item) => (
                  <motion.div
                    key={item._id}
                    variants={cardEntrance}
                    initial={shouldReduceMotion ? false : 'hidden'}
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.2 }}
                    className="relative pg-card p-6 md:p-7"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute -left-[35px] md:-left-[43px] top-7 w-5 h-5 rounded-full bg-[#FFFFFF] border-[3px] border-[#14213D]"
                    />

                    <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                      <div>
                        <span className="pg-badge bg-[#FFD23F] text-[#14213D] text-xs mb-2">
                          {item.type}
                        </span>
                        <h3 className="pg-card-heading text-[#14213D]">{item.position}</h3>
                        <p className="text-base font-bold text-[#4A5370]">{item.organization}</p>
                      </div>

                      <div className="text-sm font-bold text-[#14213D] flex flex-col sm:items-end gap-1">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="w-4 h-4" />
                          {item.startDate} — {item.isCurrent ? 'Present' : item.endDate || 'Present'}
                        </span>
                        {item.location && (
                          <span className="inline-flex items-center gap-1.5 text-xs text-[#4A5370]">
                            <MapPin className="w-3.5 h-3.5" />
                            {item.location}
                          </span>
                        )}
                      </div>
                    </div>

                    <p className="text-sm md:text-base text-[#14213D]/90 leading-relaxed mb-3">
                      {item.description}
                    </p>

                    {item.highlights && item.highlights.length > 0 && (
                      <ul className="space-y-1.5 pt-2 border-t border-[#14213D]/15">
                        {item.highlights.map((hl, idx) => (
                          <li key={idx} className="text-sm text-[#4A5370] flex items-start gap-2">
                            <span className="mt-1.5 w-2 h-2 rounded-full bg-[#14213D] shrink-0" />
                            <span>{hl}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Education Timeline */}
        {activeTab === 'education' && (
          <div>
            {education.length === 0 ? (
              <EmptyState
                title="No education entries published yet"
                description="Education records added in the admin dashboard appear here."
              />
            ) : (
              <div className="relative pl-6 md:pl-8 border-l-[3px] border-[#14213D] space-y-6">
                {education.map((edu) => (
                  <motion.div
                    key={edu._id}
                    variants={cardEntrance}
                    initial={shouldReduceMotion ? false : 'hidden'}
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.2 }}
                    className="relative pg-card p-6 md:p-7"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute -left-[35px] md:-left-[43px] top-7 w-5 h-5 rounded-full bg-[#FFD23F] border-[3px] border-[#14213D]"
                    />

                    <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                      <div>
                        <h3 className="pg-card-heading text-[#14213D]">{edu.degree}</h3>
                        {edu.fieldOfStudy && (
                          <p className="text-sm font-bold text-[#14213D]/80">{edu.fieldOfStudy}</p>
                        )}
                        <p className="text-base font-bold text-[#4A5370] mt-0.5">{edu.institution}</p>
                      </div>

                      <div className="text-sm font-bold text-[#14213D] flex flex-col sm:items-end gap-1">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="w-4 h-4" />
                          {edu.startDate} — {edu.isCurrent ? 'Present' : edu.endDate || 'Present'}
                        </span>
                        {edu.grade && (
                          <span className="pg-badge bg-[#FFD23F] text-[#14213D] text-xs">
                            {edu.grade}
                          </span>
                        )}
                      </div>
                    </div>

                    {edu.description && (
                      <p className="text-sm md:text-base text-[#4A5370] leading-relaxed">
                        {edu.description}
                      </p>
                    )}
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Certifications Grid */}
        {activeTab === 'certifications' && (
          <div>
            {certifications.length === 0 ? (
              <EmptyState
                title="No certifications published yet"
                description="Certificates uploaded in the admin dashboard appear here."
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {certifications.map((cert) => (
                  <motion.div
                    key={cert._id}
                    variants={cardEntrance}
                    initial={shouldReduceMotion ? false : 'hidden'}
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.2 }}
                    className="flex"
                  >
                    <AntigravityCard
                      tiltStrength={7}
                      liftY={-6}
                      className="pg-card pg-card-interactive p-6 flex flex-col justify-between gap-4 w-full"
                    >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="pg-badge bg-[#FFD23F] text-[#14213D] text-xs">
                          {cert.issueDate}
                        </span>
                        {cert.credentialId && (
                          <span className="text-xs font-mono text-[#4A5370]">
                            ID: {cert.credentialId}
                          </span>
                        )}
                      </div>
                      <h3 className="pg-card-heading text-[#14213D]">{cert.title}</h3>
                      <p className="text-sm font-bold text-[#4A5370]">{cert.issuingOrganization}</p>
                      {cert.description && (
                        <p className="text-sm text-[#4A5370] leading-relaxed">{cert.description}</p>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2 pt-3 border-t border-[#14213D]/15">
                      {cert.credentialUrl && (
                        <a
                          href={cert.credentialUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="pg-btn pg-btn-primary text-xs px-3.5 py-2"
                        >
                          <span>Verify</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                      {cert.certificateMedia?.url && (
                        <a
                          href={cert.certificateMedia.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="pg-btn pg-btn-surface text-xs px-3.5 py-2"
                        >
                          <span>View Certificate</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                    </AntigravityCard>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
