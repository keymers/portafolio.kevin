import React, { useState, useEffect } from 'react'
import type { Testimonial } from '../services/supabase'
import { TestimonialsService } from '../services/testimonials'
import { useSupabase } from '../hooks/useSupabase'

interface TestimonialStats {
  total: number
  average: number
  fiveStar: number
  fiveStarPercentage: number
}

export default function TestimonialsSection({ limit }: { limit?: number } = {}) {
  const { supabase, loading: supabaseLoading, error: supabaseError } = useSupabase()
  const [testimonials, setTestimonials] = useState<Testimonial[]>([])
  const [stats, setStats] = useState<TestimonialStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [expanded, setExpanded] = useState<{ [key: number]: boolean }>({})

  const testSupabaseConnection = async () => {
    if (!supabase) return
    
    try {
      
      // Probar consulta sin filtros
      const { data: allData, error: allError } = await supabase
        .from('testimonials')
        .select('*')
      
    } catch (err) {
      console.error('❌ Error en prueba:', err)
    }
  }

  useEffect(() => {
    if (supabase && !supabaseLoading) {
      loadTestimonials()
      testSupabaseConnection() // Ejecutar prueba
    }
  }, [supabase, supabaseLoading])

  const loadTestimonials = async () => {
    if (!supabase) return

    try {
      setLoading(true)
      
      // 🚀 OPTIMIZACIÓN: Un solo request en lugar de dos
      const { testimonials: testimonialsData, stats: statsData } = await TestimonialsService.getTestimonialsAndStatsWithClient(supabase)
      
      setTestimonials(testimonialsData)
      setStats(statsData)
    } catch (err) {
      console.error('❌ Error loading testimonials:', err)
      setError('Error al cargar los testimonios')
    } finally {
      setLoading(false)
    }
  }

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <span
        key={i}
        className={`text-xl transition-colors duration-300 ${
          i < rating ? 'text-amber-300' : 'text-slate-600'
        }`}
      >
        ★
      </span>
    ))
  }

  const toggleExpand = (id: number) => {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  if (supabaseError) {
    // Los errores técnicos se registran en consola, nunca se muestran al visitante.
    console.error('No se pudieron cargar los testimonios:', supabaseError)
    return (
      <section className="py-10 text-center">
        <p className="text-slate-400">
          Pronto publicaremos aquí las opiniones de clientes.
        </p>
      </section>
    )
  }

  if (supabaseLoading) {
    return (
      <section className="py-16 bg-gray-800/50 backdrop-blur-sm rounded-lg border border-gray-600/30">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-400 mx-auto"></div>
            <p className="mt-4 text-gray-300">Inicializando...</p>
          </div>
        </div>
      </section>
    )
  }

  if (loading) {
    return (
      <section className="py-12 bg-surface rounded-md border border-line">
        <div className="container mx-auto px-4">
          <div className="text-left">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-brand-ink"></div>
            <p className="mt-4 text-ink-secondary">Cargando opiniones de clientes...</p>
          </div>
        </div>
      </section>
    )
  }

  if (error) {
    return (
      <section className="py-12 bg-surface rounded-md border border-line">
        <div className="container mx-auto px-4">
          <div className="text-left">
            <p className="text-ink">{error}</p>
            <button
              onClick={loadTestimonials}
              className="mt-4 px-4 py-2 bg-brand text-ink rounded hover:bg-brand-hover transition-colors duration-200"
            >
              Reintentar
            </button>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="py-10 bg-surface rounded-md border border-line">
      <div className="container mx-auto px-4">
        {/* Testimonials Grid */}
        {testimonials.length > 0 ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
              {(limit ? testimonials.slice(0, limit) : testimonials).map((testimonial) => (
                <div
                  key={testimonial.id}
                  className="bg-surface-alt rounded p-6 transition-colors duration-200 border border-line hover:border-brand-ink"
                >
                  {/* Rating */}
                  <div className="flex mb-4">
                    {renderStars(testimonial.rating)}
                  </div>

                  {/* Comment */}
                  {(() => {
                    const limite = 200; // Puedes ajustar el límite de caracteres
                    const isLong = testimonial.comment.length > limite;
                    const isExpanded = expanded[testimonial.id];
                    const textoMostrar = isExpanded ? testimonial.comment : testimonial.comment.slice(0, limite) + (isLong ? "..." : "");

                    return (
                      <p
                        className="text-ink-secondary mb-6 text-left leading-relaxed break-words max-h-52 overflow-auto transition-all duration-300"
                        style={{ whiteSpace: 'pre-line' }}
                      >
                        "{textoMostrar}"
                        {isLong && (
                          <span
                            className="ml-2 text-brand-ink cursor-pointer font-semibold hover:underline"
                            onClick={() => toggleExpand(testimonial.id)}
                          >
                            {isExpanded ? "Ver menos" : "Ver más"}
                          </span>
                        )}
                      </p>
                    );
                  })()}

                  {/* Author */}
                  <div className="flex items-center">
                    {testimonial.image_url ? (
                      <img
                        src={testimonial.image_url}
                        alt={testimonial.name}
                        className="w-12 h-12 rounded-full mr-4 object-cover border-2 border-accent/30 shadow-md"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                          const placeholder = e.currentTarget.parentElement?.querySelector('.image-placeholder');
                          if (placeholder) placeholder.classList.remove('hidden');
                        }}
                        onLoad={() => {
                          // Imagen cargada
                        }}
                      />
                    ) : null}
                    {/* Placeholder cuando no hay imagen o falla */}
                    <div className={`w-12 h-12 rounded-full mr-4 bg-brand flex items-center justify-center text-ink font-bold text-lg border border-line ${testimonial.image_url ? 'hidden image-placeholder' : ''}`}>
                      {testimonial.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="font-semibold text-ink">
                        {testimonial.name}
                      </div>
                      {testimonial.position && (
                        <div className="text-ink-muted text-sm">
                          {testimonial.position}
                        </div>
                      )}
                      {testimonial.company && (
                        <div className="text-ink-muted text-sm">
                          {testimonial.company}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            {limit && (
              <div className="text-left mt-8">
                <a
                  href="/testimonios"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center px-6 py-3 bg-brand text-ink rounded hover:bg-brand-hover transition-colors duration-200"
                >
                  Ver todos los testimonios
                  <svg
                    className="ml-2 w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 19l7-7m0 0l-7-7m7 7H3"
                    />
                  </svg>
                </a>
              </div>
            )}
          </>
        ) : (
          <div className="text-left py-8">
            <p className="text-ink-secondary">
              Pronto publicaremos aquí las opiniones de clientes.
            </p>
          </div>
        )}
      </div>
    </section>
  )
} 