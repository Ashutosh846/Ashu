import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion, useReducedMotion } from 'framer-motion';
import { toast } from 'sonner';
import { Mail, Phone, MapPin, Send, CheckCircle2, Loader2 } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext.jsx';
import { publicApi } from '../services/portfolioApi.js';
import { SectionHeader } from '../components/SectionHeader.jsx';
import { AntigravityDotsCanvas } from '../components/AntigravityDotsCanvas.jsx';
import { DynamicIcon } from '../utils/iconMap.jsx';
import { fadeUpVariant } from '../animations/motionVariants.js';

const contactFormSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name (at least 2 characters)'),
  email: z.string().trim().email('Please enter a valid email address'),
  subject: z.string().trim().min(2, 'Please enter a subject'),
  message: z.string().trim().min(10, 'Message must be at least 10 characters'),
  website: z.string().max(0).optional(), // honeypot
});

export const ContactSection = () => {
  const { data } = usePortfolio();
  const shouldReduceMotion = useReducedMotion();
  const [submitted, setSubmitted] = useState(false);

  const profile = data?.profile;
  const socialLinks = data?.socialLinks || [];
  const sectionCopy = data?.settings?.sectionCopy;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(contactFormSchema),
    defaultValues: { name: '', email: '', subject: '', message: '', website: '' },
  });

  const onSubmit = async (values) => {
    try {
      await publicApi.submitContact(values);
      setSubmitted(true);
      toast.success('Message sent! Thank you for reaching out.');
      reset();
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to send message. Please try again.';
      toast.error(msg);
    }
  };

  return (
    <section id="contact" className="relative overflow-hidden bg-[#FFD23F] py-16 md:py-24">
      <AntigravityDotsCanvas spacing={32} influenceRadius={165} baseAlpha={0.16} />
      <div className="pg-container relative z-10">
        <SectionHeader
          badge="GET IN TOUCH"
          title={sectionCopy?.contactTitle || 'CONTACT'}
          subtitle={sectionCopy?.contactSubtitle}
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left: Direct Info & Socials */}
          <motion.div
            variants={fadeUpVariant}
            initial={shouldReduceMotion ? false : 'hidden'}
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            className="lg:col-span-5 space-y-5"
          >
            <div className="bg-[#14213D] text-[#FFFFFF] border-[2.5px] border-[#14213D] rounded-[17.6px] shadow-[8px_8px_0_#FF5A1F] p-6 sm:p-8 space-y-6">
              {profile?.availabilityText && (
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-[8px] bg-[#FFD23F] text-[#14213D] text-xs font-extrabold">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#15803D]" />
                  <span>{profile.availabilityText}</span>
                </div>
              )}

              <div className="space-y-4">
                {profile?.email && (
                  <a
                    href={`mailto:${profile.email}`}
                    className="flex items-center gap-3.5 p-3 rounded-[11.2px] bg-[#FFFFFF]/10 hover:bg-[#FFFFFF]/15 transition-colors"
                  >
                    <div className="w-11 h-11 rounded-[8px] bg-[#FFD23F] text-[#14213D] flex items-center justify-center shrink-0">
                      <Mail className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs uppercase font-bold text-[#FFD23F]">Email</p>
                      <p className="text-sm sm:text-base font-semibold truncate">{profile.email}</p>
                    </div>
                  </a>
                )}

                {profile?.phone && (
                  <a
                    href={`tel:${profile.phone}`}
                    className="flex items-center gap-3.5 p-3 rounded-[11.2px] bg-[#FFFFFF]/10 hover:bg-[#FFFFFF]/15 transition-colors"
                  >
                    <div className="w-11 h-11 rounded-[8px] bg-[#FFD23F] text-[#14213D] flex items-center justify-center shrink-0">
                      <Phone className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs uppercase font-bold text-[#FFD23F]">Phone</p>
                      <p className="text-sm sm:text-base font-semibold">{profile.phone}</p>
                    </div>
                  </a>
                )}

                {profile?.location && (
                  <div className="flex items-center gap-3.5 p-3 rounded-[11.2px] bg-[#FFFFFF]/10">
                    <div className="w-11 h-11 rounded-[8px] bg-[#FFD23F] text-[#14213D] flex items-center justify-center shrink-0">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs uppercase font-bold text-[#FFD23F]">Location</p>
                      <p className="text-sm sm:text-base font-semibold">{profile.location}</p>
                    </div>
                  </div>
                )}
              </div>

              {socialLinks.length > 0 && (
                <div className="pt-4 border-t border-[#FFFFFF]/20">
                  <p className="text-xs uppercase font-extrabold tracking-wider text-[#FFD23F] mb-3">
                    Social Channels
                  </p>
                  <div className="flex flex-wrap gap-2.5">
                    {socialLinks.map((link) => (
                      <a
                        key={link._id}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-3.5 py-2 rounded-[8px] bg-[#FFFFFF] text-[#14213D] font-bold text-xs hover:bg-[#FFD23F] transition-colors min-h-[44px]"
                      >
                        <DynamicIcon name={link.icon || link.platform} className="w-4 h-4" />
                        <span>{link.label || link.platform}</span>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>

          {/* Right: Contact Form */}
          <motion.div
            variants={fadeUpVariant}
            initial={shouldReduceMotion ? false : 'hidden'}
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            className="lg:col-span-7"
          >
            <form
              onSubmit={handleSubmit(onSubmit)}
              noValidate
              className="pg-card p-6 sm:p-8 space-y-5"
            >
              {submitted && (
                <div
                  role="status"
                  className="p-4 rounded-[11.2px] bg-[#DCFCE7] border-2 border-[#14213D] flex items-center gap-3 text-[#15803D]"
                >
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
                  <p className="text-sm font-bold">
                    Message received! Thank you for getting in touch.
                  </p>
                </div>
              )}

              {/* Honeypot Spam Trap */}
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="hidden"
                {...register('website')}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="contact-name" className="block text-sm font-extrabold text-[#14213D] mb-1.5">
                    Your Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    placeholder="Jane Doe"
                    className="pg-input"
                    {...register('name')}
                  />
                  {errors.name && (
                    <p className="mt-1 text-xs font-bold text-[#B91C1C]">{errors.name.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="contact-email" className="block text-sm font-extrabold text-[#14213D] mb-1.5">
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    placeholder="jane@company.com"
                    className="pg-input"
                    {...register('email')}
                  />
                  {errors.email && (
                    <p className="mt-1 text-xs font-bold text-[#B91C1C]">{errors.email.message}</p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="contact-subject" className="block text-sm font-extrabold text-[#14213D] mb-1.5">
                  Subject
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  placeholder="Project collaboration or role inquiry"
                  className="pg-input"
                  {...register('subject')}
                />
                {errors.subject && (
                  <p className="mt-1 text-xs font-bold text-[#B91C1C]">{errors.subject.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-sm font-extrabold text-[#14213D] mb-1.5">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  placeholder="Tell me about your project, timeline, or idea..."
                  className="pg-input resize-y"
                  {...register('message')}
                />
                {errors.message && (
                  <p className="mt-1 text-xs font-bold text-[#B91C1C]">{errors.message.message}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="pg-btn pg-btn-primary w-full sm:w-auto px-8 py-3.5 text-base"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Sending...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Send Message</span>
                  </>
                )}
              </button>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
