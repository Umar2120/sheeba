import "./globals.css";
import { ListOrdered, ShoppingBag, Sparkles, UtensilsCrossed, Users, Award, ChevronDown, ArrowRight } from "lucide-react";
import { Reveal } from "@/components/reveal";
import Link from "next/link";

export const metadata = {
  title: "Sheeba Dastar Khwan - Event Management",
  description: "Premium event management services with authentic flavors and unforgettable experiences",
};

export default function HomePage() {
  return (
    <div className="min-h-screen bg-cream overflow-x-hidden">
      {/* Animated Background Elements */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-primary/5 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-secondary/5 rounded-full blur-3xl animate-float-slow" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gold/5 rounded-full blur-3xl animate-pulse-soft" />
      </div>

      {/* Navigation */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-cream/90 backdrop-blur-md border-b border-border/50">
        <nav className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center animate-scale-in">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="font-display text-xl font-bold text-text-dark">
              Sheeba <span className="text-primary">Dastar</span> Khwan
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-10">
            <a href="#about" className="text-text-medium hover:text-primary transition-colors font-medium text-sm">About</a>
            <a href="#services" className="text-text-medium hover:text-primary transition-colors font-medium text-sm">Services</a>
            <a href="#menu" className="text-text-medium hover:text-primary transition-colors font-medium text-sm">Menu</a>
            <a href="#testimonials" className="text-text-medium hover:text-primary transition-colors font-medium text-sm">Reviews</a>
          </div>

          <div className="hidden md:flex items-center gap-4">
            <Link
              href="/login"
              className="px-5 py-2.5 text-sm font-medium text-text-dark hover:text-primary transition-colors border border-border rounded-full hover:border-primary/50"
            >
              Client Login
            </Link>
            <Link
              href="/login"
              className="px-6 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-primary to-primary-dark rounded-full hover:from-primary-dark hover:to-primary transition-all shadow-lg hover:shadow-xl"
            >
              Admin Panel
              <ArrowRight className="w-4 h-4 ml-2 inline-block transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </nav>
      </header>

      <main>
        {/* Hero Section */}
        <section className="relative min-h-screen flex items-center justify-center pt-20">
          <div className="max-w-7xl mx-auto px-6 py-20 grid lg:grid-cols-2 gap-16 items-center">
            {/* Left Content */}
            <div>
              <Reveal delay={0}>
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium mb-6 animate-fade-up">
                  <Sparkles className="w-4 h-4" />
                  Established 2018 · Serving 5000+ Events
                </div>
              </Reveal>

              <Reveal delay={100}>
                <h1 className="font-display text-5xl md:text-7xl lg:text-8xl font-bold text-text-dark leading-[1.05] tracking-tight animate-fade-up">
                  Where Tradition Meets
                  <br />
                  <span className="text-shimmer">Celebration</span>
                </h1>
              </Reveal>

              <Reveal delay={200}>
                <p className="mt-6 text-lg md:text-xl text-text-medium max-w-xl leading-relaxed animate-fade-up">
                  Experience the art of authentic event management. From intimate gatherings to grand celebrations, we craft unforgettable moments with exquisite flavors and impeccable service.
                </p>
              </Reveal>

              <Reveal delay={300}>
                <div className="mt-10 flex flex-wrap items-center gap-4 animate-fade-up">
                  <Link
                    href="/login"
                    className="group px-8 py-4 rounded-2xl bg-gradient-to-r from-primary to-primary-dark text-white font-semibold text-base shadow-xl hover:shadow-2xl hover:from-primary-dark hover:to-primary transition-all duration-300 flex items-center gap-3"
                  >
                    Start Planning
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </Link>
                  <Link
                    href="#menu"
                    className="px-8 py-4 rounded-2xl border-2 border-primary/30 text-primary font-semibold text-base hover:bg-primary/5 hover:border-primary transition-all duration-300 flex items-center gap-3"
                  >
                    <UtensilsCrossed className="w-5 h-5" />
                    Explore Menu
                  </Link>
                </div>
              </Reveal>

              <Reveal delay={400}>
                <div className="mt-12 flex flex-wrap items-center gap-8 animate-fade-up">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-gold to-yellow-400 flex items-center justify-center">
                      <Award className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <p className="font-display text-2xl font-bold text-text-dark">15+</p>
                      <p className="text-sm text-text-light">Years Experience</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
                      <Users className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <p className="font-display text-2xl font-bold text-text-dark">5000+</p>
                      <p className="text-sm text-text-light">Happy Clients</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-secondary to-accent flex items-center justify-center">
                      <UtensilsCrossed className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <p className="font-display text-2xl font-bold text-text-dark">200+</p>
                      <p className="text-sm text-text-light">Signature Dishes</p>
                    </div>
                  </div>
                </div>
              </Reveal>
            </div>

            {/* Right Visual - Hero Image Section */}
            <div className="relative">
              <Reveal delay={200} className="relative">
                {/* Hero background image with overlay */}
                <div className="aspect-[4/5] rounded-3xl overflow-hidden bg-primary/5 border border-border/50">
                  <img
                    src="/images/hero.jpg"
                    alt="Sheeba Dastar Khwan event - elegant celebration with traditional cuisine"
                    className="w-full h-full object-cover transition-opacity duration-500 hover:opacity-90"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent"></div>
                </div>

                {/* Floating decorative elements */}
                <div className="absolute -top-4 -right-4 w-24 h-24 rounded-2xl bg-gradient-to-br from-gold to-yellow-300 opacity-20 blur-xl animate-float" />
                <div className="absolute bottom-8 left-8 w-16 h-16 rounded-full bg-primary/20 animate-float-slow" />
                <div className="absolute top-1/2 right-0 w-12 h-12 rounded-xl bg-secondary/20 animate-pulse-soft" />
              </Reveal>
            </div>
          </div>

            {/* Scroll indicator - MUST BE INSIDE the hero section */}
            <div className="absolute bottom-10 left-1/2 -translate-x-1/2 animate-bounce">
              <ChevronDown className="w-6 h-6 text-text-light" />
            </div>
          </section>

          {/* Services Section */}
          <section id="services" className="py-24 md:py-32 relative">
            <div className="max-w-7xl mx-auto px-6">
              <Reveal className="text-center mb-16">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium mb-4">
                  <Sparkles className="w-4 h-4" />
                  Our Services
                </div>
                <h2 className="font-display text-4xl md:text-5xl font-bold text-text-dark">
                  Curated Experiences for Every Occasion
                </h2>
                <p className="mt-4 text-lg text-text-medium max-w-2xl mx-auto">
                  From concept to execution, we handle every detail with precision and passion
                </p>
              </Reveal>

              <div className="grid md:grid-cols-3 gap-6">
                {[
                  {
                    icon: Users,
                    title: "Wedding Celebrations",
                    desc: "Magical weddings with custom menus, elegant decor, and seamless coordination. Your dream day, perfected.",
                    delay: 0,
                  },
                  {
                    icon: UtensilsCrossed,
                    title: "Corporate Events",
                    desc: "Professional catering for conferences, galas, and team celebrations. Impress clients and reward teams.",
                    delay: 100,
                  },
                  {
                    icon: Award,
                    title: "Private Parties",
                    desc: "Intimate gatherings to grand soirées. Birthdays, anniversaries, and milestones celebrated in style.",
                    delay: 200,
                  },
                ].map((service, i) => (
                  <Reveal key={service.title} delay={service.delay} className="group">
                    <div className="glass dark:bg-white/5 p-8 rounded-2xl border border-border/50 hover:border-gold/50 transition-all duration-500 hover:shadow-2xl hover:-translate-y-2">
                      <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                        <service.icon className="w-7 h-7 text-primary" />
                      </div>
                      <h3 className="font-display text-xl font-bold text-text-dark mb-3">{service.title}</h3>
                      <p className="text-text-medium leading-relaxed">{service.desc}</p>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </section>

          {/* About Section */}
          <section id="about" className="py-24 md:py-32 bg-light-bg/50 relative">
            <div className="max-w-7xl mx-auto px-6">
              <div className="grid lg:grid-cols-2 gap-16 items-center">
                <div>
                  <Reveal delay={0}>
                    <div className="relative aspect-[4/3]">
                      <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-secondary/10 rounded-3xl" />
                      <div className="absolute inset-4 bg-cream rounded-2xl border border-border/30 shadow-2xl overflow-hidden">
                        <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg%20width%3D%2260%22%20height%3D%2260%22%20viewBox%3D%220%200%2060%2060%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cg%20fill%3D%22none%22%20fill-rule%3D%22evenodd%22%3E%3Cg%20fill%3D%22%238B4513%22%20fill-opacity%3D%220.02%22%3E%3Cpath%20d%3D%22M36%2034v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6%2034v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6%204V0H4v4H0v2h4v4h2V6h4V4H6z%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3C%2Fsvg%3E')] opacity-50" />
                        <div className="relative h-full flex items-center justify-center p-8">
                          <div className="text-center">
                            <div className="w-24 h-24 mx-auto mb-4 rounded-xl bg-gradient-to-br from-gold/20 to-yellow-300/20 flex items-center justify-center">
                              <Award className="w-12 h-12 text-gold" />
                            </div>
                            <p className="font-display text-2xl font-bold text-text-dark">Heritage & Excellence</p>
                            <p className="mt-2 text-text-medium">Since 2018</p>
                          </div>
                        </div>
                      </div>
                      <div className="absolute -bottom-6 -right-6 w-32 h-32 rounded-2xl bg-gradient-to-br from-gold to-yellow-300 opacity-10 blur-2xl" />
                    </div>
                  </Reveal>
                </div>

                <div>
                  <Reveal delay={100}>
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium mb-4">
                      <Sparkles className="w-4 h-4" />
                      Our Story
                    </div>
                  </Reveal>

                  <Reveal delay={200}>
                    <h2 className="font-display text-4xl md:text-5xl font-bold text-text-dark mb-6">
                      A Legacy of Flavor & Hospitality
                    </h2>
                  </Reveal>

                  <Reveal delay={300}>
                    <div className="space-y-4 text-text-medium leading-relaxed">
                      <p>
                        Founded in 2018, Sheeba Dastar Khwan began with a simple vision: to bring the authentic tastes of traditional cuisine to modern celebrations. What started as a family kitchen has grown into a premier event management service, trusted by thousands.
                      </p>
                      <p>
                        Our name, "Dastar Khwan," reflects the traditional spread where families gather to share meals and create memories. We honor this heritage by crafting every dish with time-honored recipes, premium ingredients, and the warmth of home cooking.
                      </p>
                    </div>
                  </Reveal>

                  <Reveal delay={400}>
                    <div className="mt-8 grid grid-cols-2 gap-4">
                      {[
                        "Hand-picked premium ingredients",
                        "Generational family recipes",
                        "Customized menu design",
                        "End-to-end event management",
                      ].map((feature) => (
                        <div key={feature} className="flex items-center gap-3 p-4 bg-white/50 rounded-xl border border-border/50">
                          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                            <Award className="w-5 h-5 text-primary" />
                          </div>
                          <span className="text-text-dark font-medium">{feature}</span>
                        </div>
                      ))}
                    </div>
                  </Reveal>
                </div>
              </div>
            </div>
          </section>

          {/* Menu Preview Section */}
          <section id="menu" className="py-24 md:py-32 relative">
            <div className="max-w-7xl mx-auto px-6">
              <Reveal className="text-center mb-16">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium mb-4">
                  <UtensilsCrossed className="w-4 h-4" />
                  Signature Menu
                </div>
                <h2 className="font-display text-4xl md:text-5xl font-bold text-text-dark">
                  Flavors That Tell a Story
                </h2>
                <p className="mt-4 text-lg text-text-medium max-w-2xl mx-auto">
                  Each dish is crafted with heritage recipes and the finest ingredients
                </p>
              </Reveal>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[
                  {
                    name: "Royal Biryani",
                    desc: "Fragrant basmati rice layered with tender meat, saffron, and aromatic spices. Slow-cooked to perfection.",
                    category: "Main Course",
                    price: "₹450/kg",
                    icon: UtensilsCrossed,
                    delay: 0,
                  },
                  {
                    name: "Shahi Korma",
                    desc: "Rich, creamy curry with cashew paste, yogurt, and royal spices. A Mughlai masterpiece.",
                    category: "Main Course",
                    price: "₹380/kg",
                    icon: UtensilsCrossed,
                    delay: 100,
                  },
                  {
                    name: "Dum Pukht Kebabs",
                    desc: "Succulent minced meat kebabs slow-cooked in sealed pots with herbs and spices.",
                    category: "Starters",
                    price: "₹520/kg",
                    icon: Sparkles,
                    delay: 200,
                  },
                  {
                    name: "Zaafrani Pulao",
                    desc: "Saffron-infused rice with nuts, raisins, and whole spices. A festive favorite.",
                    category: "Rice",
                    price: "₹320/kg",
                    icon: UtensilsCrossed,
                    delay: 300,
                  },
                  {
                    name: "Sheer Khurma",
                    desc: "Traditional vermicelli pudding with dates, nuts, and cardamom. Eid speciality.",
                    category: "Desserts",
                    price: "₹280/kg",
                    icon: Award,
                    delay: 400,
                  },
                  {
                    name: "Assorted Naan Basket",
                    desc: "Freshly baked naan varieties: butter, garlic, cheese, and stuffed. Served hot.",
                    category: "Breads",
                    price: "₹180/kg",
                    icon: Sparkles,
                    delay: 500,
                  },
                ].map((item) => (
                  <Reveal key={item.name} delay={item.delay} className="group">
                    <div className="glass dark:bg-white/5 p-6 rounded-2xl border border-border/50 hover:border-gold/50 transition-all duration-500 hover:shadow-2xl hover:-translate-y-1">
                      <div className="flex items-start justify-between gap-4 mb-4">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center flex-shrink-0">
                          <item.icon className="w-6 h-6 text-primary" />
                        </div>
                        <span className="text-sm font-semibold text-gold whitespace-nowrap">{item.price}</span>
                      </div>
                      <h3 className="font-display text-xl font-bold text-text-dark mb-2 group-hover:text-primary transition-colors">{item.name}</h3>
                      <p className="text-text-medium text-sm mb-4 leading-relaxed">{item.desc}</p>
                      <div className="flex items-center justify-between">
                        <span className="px-3 py-1 text-xs font-medium bg-primary/10 text-primary rounded-full">{item.category}</span>
                        <span className="text-sm text-text-light">Qty: kg/g</span>
                      </div>
                    </div>
                  </Reveal>
                ))}
              </div>

              <Reveal delay={600} className="text-center mt-12">
                <Link
                  href="/login"
                  className="inline-flex items-center gap-3 px-8 py-4 rounded-2xl bg-gradient-to-r from-primary to-primary-dark text-white font-semibold text-base shadow-xl hover:shadow-2xl hover:from-primary-dark hover:to-primary transition-all duration-300"
                >
                  View Full Menu & Order
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </Reveal>
            </div>
          </section>

          {/* Testimonials Section */}
          <section id="testimonials" className="py-24 md:py-32 bg-light-bg/50 relative">
            <div className="max-w-7xl mx-auto px-6">
              <Reveal className="text-center mb-16">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium mb-4">
                  <Award className="w-4 h-4" />
                  Testimonials
                </div>
                <h2 className="font-display text-4xl md:text-5xl font-bold text-text-dark">
                  Trusted by Thousands
                </h2>
                <p className="mt-4 text-lg text-text-medium max-w-2xl mx-auto">
                  Hear from families who celebrated their special moments with us
                </p>
              </Reveal>

              <div className="grid md:grid-cols-3 gap-6">
                {[
                  {
                    quote: "Sheeba Dastar Khwan made our daughter's wedding absolutely magical. The food was exceptional, the service impeccable, and every guest complimented the flavors. Truly a memorable experience!",
                    author: "Ahmed & Fatima Khan",
                    event: "Wedding Reception &middot; 2024",
                    rating: 5,
                    delay: 0,
                  },
                  {
                    quote: "We've used their catering for our annual corporate gala three years running. Consistency, quality, and professionalism - they never disappoint. The team handles everything seamlessly.",
                    author: "Rajesh Mehta",
                    event: "Corporate Gala &middot; 2023-2025",
                    rating: 5,
                    delay: 100,
                  },
                  {
                    quote: "Our 25th anniversary celebration was perfect thanks to their team. Custom menu, beautiful presentation, and the Sheer Khurma was the highlight. Highly recommend for any special occasion!",
                    author: "Priya & Sanjay Sharma",
                    event: "Anniversary &middot; 2024",
                    rating: 5,
                    delay: 200,
                  },
                ].map((testimonial) => (
                  <Reveal key={testimonial.author} delay={testimonial.delay} className="group">
                    <div className="glass dark:bg-white/5 p-8 rounded-2xl border border-border/50 hover:border-gold/50 transition-all duration-500 hover:shadow-2xl hover:-translate-y-2 h-full">
                      <div className="flex items-center gap-1 mb-4">
                        {[...Array(testimonial.rating)].map((_, i) => (
                          <Award key={i} className="w-5 h-5 text-gold fill-current" />
                        ))}
                      </div>
                      <p className="text-text-medium leading-relaxed mb-6">"{testimonial.quote}"</p>
                      <div className="border-t border-border/50 pt-4">
                        <p className="font-semibold text-text-dark">{testimonial.author}</p>
                        <p className="text-sm text-text-light">{testimonial.event}</p>
                      </div>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </section>

          {/* CTA Section */}
          <section className="py-24 md:py-32 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-primary via-primary-dark to-secondary" />
            <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg%20width%3D%2260%22%20height%3D%2260%22%20viewBox%3D%220%200%2060%2060%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cg%20fill%3D%22none%22%20fill-rule%3D%22evenodd%22%3E%3Cg%20fill%3D%22%23ffffff%22%20fill-opacity%3D%220.02%22%3E%3Cpath%20d%3D%22M36%2034v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6%2034v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6%204V0H4v4H0v2h4v4h2V6h4V4H6z%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3C%2Fsvg%3E')] opacity-50" />
            <div className="absolute top-0 right-0 w-96 h-96 bg-gold/10 rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-0 w-72 h-72 bg-white/5 rounded-full blur-3xl" />

            <div className="max-w-7xl mx-auto px-6 relative z-10 text-center">
              <Reveal delay={0}>
                <h2 className="font-display text-4xl md:text-6xl font-bold text-white mb-6">
                  Ready to Create Your Perfect Event?
                </h2>
              </Reveal>
              <Reveal delay={100}>
                <p className="text-xl text-white/80 max-w-2xl mx-auto mb-10">
                  Let us handle every detail while you enjoy the celebration. Book a consultation today.
                </p>
              </Reveal>
              <Reveal delay={200}>
                <div className="flex flex-wrap items-center justify-center gap-4">
                  <Link
                    href="/login"
                    className="px-8 py-4 rounded-2xl bg-white text-primary font-semibold text-base shadow-xl hover:shadow-2xl hover:bg-cream transition-all duration-300"
                  >
                    Book Consultation
                  </Link>
                  <Link
                    href="#menu"
                    className="px-8 py-4 rounded-2xl border-2 border-white/30 text-white font-semibold text-base hover:bg-white/10 hover:border-white/50 transition-all duration-300"
                  >
                    Explore Menu
                  </Link>
                </div>
              </Reveal>
            </div>
          </section>
        </main>

        {/* Footer */}
        <footer className="bg-text-dark text-white py-16 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-t from-text-dark to-transparent opacity-50" />
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-primary/10 rounded-full blur-3xl" />

          <div className="max-w-7xl mx-auto px-6 relative z-10">
            <div className="grid md:grid-cols-4 gap-12 mb-12">
              <div className="md:col-span-2">
                <Link href="/" className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
                    <Sparkles className="w-5 h-5 text-white" />
                  </div>
                  <span className="font-display text-xl font-bold text-white">
                    Sheeba <span className="text-gold">Dastar</span> Khwan
                  </span>
                </Link>
                <p className="text-white/60 max-w-sm leading-relaxed">
                  Crafting unforgettable events with authentic flavors since 2018. Where tradition meets celebration.
                </p>
                <div className="mt-6 flex gap-4">
                  <a href="#" className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-primary transition-colors">
                    <Sparkles className="w-5 h-5" />
                  </a>
                  <a href="#" className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-primary transition-colors">
                    <Users className="w-5 h-5" />
                  </a>
                  <a href="#" className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-primary transition-colors">
                    <UtensilsCrossed className="w-5 h-5" />
                  </a>
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-white mb-4">Quick Links</h4>
                <nav className="space-y-2">
                  <a href="#about" className="text-white/60 hover:text-gold transition-colors block">About Us</a>
                  <a href="#services" className="text-white/60 hover:text-gold transition-colors block">Services</a>
                  <a href="#menu" className="text-white/60 hover:text-gold transition-colors block">Menu</a>
                  <a href="#testimonials" className="text-white/60 hover:text-gold transition-colors block">Reviews</a>
                  <a href="/login" className="text-white/60 hover:text-gold transition-colors block">Login</a>
                </nav>
              </div>

              <div>
                <h4 className="font-semibold text-white mb-4">Contact</h4>
                <address className="text-white/60 not-italic space-y-2">
                  <p>123 Heritage Street</p>
                  <p>Old City, Hyderabad 500002</p>
                  <p className="mt-2">
                    <a href="tel:+919876543210" className="hover:text-gold transition-colors">+91 98765 43210</a>
                  </p>
                  <p>
                    <a href="mailto:info@sheebadastarkhwan.com" className="hover:text-gold transition-colors">info@sheebadastarkhwan.com</a>
                  </p>
                </address>
              </div>
            </div>

            <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
              <p className="text-white/40 text-sm">
                © 2026 Sheeba Dastar Khwan. All rights reserved.
              </p>
              <p className="text-white/40 text-sm">
                Event Management System &bull; Made with passion
              </p>
            </div>
          </div>
        </footer>
      </div>
    );
}