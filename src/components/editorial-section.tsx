"use client"

import Link from "next/link"
import { motion } from "framer-motion"
import { useLanguage } from "@/lib/i18n/LanguageContext"

export function EditorialSection() {
  const { t } = useLanguage()
  return (
    <section className="py-14 md:py-32 px-4 md:px-20 bg-[#111827] overflow-hidden">
      <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-16">
        <motion.div
          className="md:col-span-7 relative aspect-[16/9]"
          initial={{ opacity: 0, x: -50 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <div className="absolute -inset-4 bg-gradient-to-r from-[#FACC15]/20 to-transparent rounded-[4px] blur-xl" />
          <div className="absolute inset-0 z-10 flex items-end rounded-[4px] bg-[radial-gradient(ellipse_at_70%_25%,rgba(252,208,32,.2),transparent_42%),linear-gradient(135deg,#4d4632,#1a1c1c)] p-6 md:p-10" role="img" aria-label="Artisan workshop photography pending upload">
            <span className="border border-white/25 bg-black/20 px-3 py-2 text-[10px] font-semibold uppercase tracking-widest text-white/70">Artisan workshop image pending</span>
          </div>
        </motion.div>
        <motion.div 
          className="md:col-span-5"
          initial={{ opacity: 0, x: 50 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          <span className="text-xs font-medium text-[#FACC15] uppercase tracking-[0.2em] block mb-6">{t("editorial.eyebrow")}</span>
          <h2 className="text-5xl font-extrabold tracking-tighter mb-8 leading-tight text-white">{t("editorial.title")}</h2>
          <p className="text-white/70 body-lg mb-10 leading-relaxed">
            {t("editorial.body")}
          </p>
          <Link href="/about">
            <motion.button
              className="text-white font-bold text-sm uppercase tracking-widest border-b-4 border-[#FACC15] pb-1 hover:border-white transition-all"
              whileHover={{ x: 10 }}
              transition={{ duration: 0.2 }}
            >
              {t("editorial.cta")}
            </motion.button>
          </Link>
        </motion.div>
      </div>
    </section>
  )
}
