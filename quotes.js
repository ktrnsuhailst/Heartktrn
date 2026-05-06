const QUOTES = [
  { text: "Every moment of resistance is a deposit into your future self.", author: "Anonymous" },
  { text: "You don't have to be great to start, but you have to start to be great.", author: "Zig Ziglar" },
  { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
  { text: "It does not matter how slowly you go as long as you do not stop.", author: "Confucius" },
  { text: "Strength does not come from what you can do. It comes from overcoming the things you thought you couldn't.", author: "Rikki Rogers" },
  { text: "You are not your urges. You are the one who observes them.", author: "Anonymous" },
  { text: "The chains of habit are too light to be felt until they are too heavy to be broken.", author: "Warren Buffett" },
  { text: "Recovery is not a race. You don't have to feel guilty if it takes you longer than you thought.", author: "Anonymous" },
  { text: "Discipline is choosing between what you want now and what you want most.", author: "Abraham Lincoln" },
  { text: "Every day is a new beginning. Take a deep breath, smile and start again.", author: "Anonymous" },
  { text: "The greatest glory in living lies not in never falling, but in rising every time we fall.", author: "Nelson Mandela" },
  { text: "Your brain is rewiring itself every day you choose freedom.", author: "Anonymous" },
  { text: "An urge is just a feeling. Feelings pass. You are stronger than a feeling.", author: "Anonymous" },
  { text: "Real men build real lives, not virtual fantasies.", author: "Anonymous" },
  { text: "The pain of discipline weighs ounces. The pain of regret weighs tons.", author: "Jim Rohn" },
  { text: "You have been assigned this mountain to show others it can be climbed.", author: "Anonymous" },
  { text: "Believe you can and you're halfway there.", author: "Theodore Roosevelt" },
  { text: "What you resist, persists. What you accept, transforms.", author: "Carl Jung" },
  { text: "The moment you feel like giving up, remember why you started.", author: "Anonymous" },
  { text: "Your future self is watching you right now through your memories.", author: "Anonymous" },
  { text: "Freedom is what you do with what's been done to you.", author: "Jean-Paul Sartre" },
  { text: "The harder the conflict, the greater the triumph.", author: "George Washington" },
  { text: "You are building the person you want to become — one decision at a time.", author: "Anonymous" },
  { text: "Suffering becomes beautiful when anyone bears great calamities with cheerfulness.", author: "Aristotle" },
  { text: "Rise above the storm and you will find the sunshine.", author: "Mario Fernandez" },
  { text: "It always seems impossible until it's done.", author: "Nelson Mandela" },
  { text: "Energy flows where attention goes. Direct yours wisely.", author: "Anonymous" },
  { text: "Your brain has neuroplasticity — it can literally rewire itself toward health.", author: "Neuroscience" },
  { text: "The urge will pass whether you act on it or not. Wait it out.", author: "Anonymous" },
  { text: "Every 'no' to porn is a 'yes' to your authentic life.", author: "Anonymous" },
  { text: "Small daily improvements lead to stunning long-term results.", author: "Anonymous" },
  { text: "You are not fighting against something. You are fighting for everything.", author: "Anonymous" },
  { text: "The best time to plant a tree was 20 years ago. The second best time is now.", author: "Chinese Proverb" },
  { text: "Rock bottom became the solid foundation on which I built my life.", author: "J.K. Rowling" },
  { text: "Courage is not the absence of fear, but taking action in spite of it.", author: "Mark Twain" },
  { text: "Progress, not perfection.", author: "12-Step Wisdom" },
  { text: "You deserve to experience real connection, real intimacy, real life.", author: "Anonymous" },
  { text: "The mind is its own place, and in itself can make a heaven of hell.", author: "John Milton" },
  { text: "Between stimulus and response there is a space. In that space lies your freedom.", author: "Viktor Frankl" },
  { text: "What lies behind us and what lies before us are tiny matters compared to what lies within us.", author: "Ralph Waldo Emerson" },
  { text: "One day at a time. One hour at a time. One minute at a time if you need.", author: "Anonymous" },
  { text: "Sobriety is not about depriving yourself. It's about freeing yourself.", author: "Anonymous" },
  { text: "The strongest people are not those who show strength in front of us but those who win battles we know nothing about.", author: "Anonymous" },
  { text: "You didn't come this far to only come this far.", author: "Anonymous" },
  { text: "Your past does not define your future. Your choices do.", author: "Anonymous" },
  { text: "Heal the wound and the scar will look after itself.", author: "Francis Bacon" },
  { text: "The brain that has been damaged by addiction can also be healed — that is the miracle of neuroplasticity.", author: "Anonymous" },
  { text: "Each morning we are born again. What we do today is what matters most.", author: "Buddha" },
  { text: "Turn your wounds into wisdom.", author: "Oprah Winfrey" },
  { text: "You are allowed to be both a masterpiece and a work in progress simultaneously.", author: "Sophia Bush" },
];

const BENEFITS_TIMELINE = [
  { day: 1, benefit: "Testosterone levels begin to normalize" },
  { day: 2, benefit: "Sleep quality starts improving" },
  { day: 3, benefit: "Mental clarity begins returning" },
  { day: 5, benefit: "Social anxiety may start decreasing" },
  { day: 7, benefit: "Testosterone peaks significantly (up to 45% increase)" },
  { day: 10, benefit: "Brain fog noticeably lifting" },
  { day: 14, benefit: "Improved motivation and drive" },
  { day: 21, benefit: "Dopamine receptors starting to heal" },
  { day: 30, benefit: "Significantly improved focus and energy" },
  { day: 45, benefit: "Real-world attraction intensifying" },
  { day: 60, benefit: "Confidence and social skills improving" },
  { day: 90, benefit: "Major neurological rewiring complete — the 'reboot'" },
  { day: 120, benefit: "Emotional regulation greatly improved" },
  { day: 180, benefit: "Depression and anxiety often significantly reduced" },
  { day: 365, benefit: "Full brain recovery, new identity established" },
];

const DAILY_REFLECTION_PROMPTS = [
  "What am I grateful for today?",
  "What triggered me today and how did I respond?",
  "What is one thing I did today that my future self will thank me for?",
  "What does my ideal life look like in 1 year?",
  "What values am I honoring by staying clean today?",
  "Who in my life inspires me to be better?",
  "What is one fear I need to face this week?",
  "How can I replace negative habits with positive ones tomorrow?",
  "What does real intimacy and connection mean to me?",
  "What would I tell a friend going through what I'm experiencing?",
  "What emotions am I avoiding by seeking escape?",
  "What am I really hungry for — and how can I meet that need healthily?",
  "What does the strongest version of me look like?",
  "What small win can I celebrate from today?",
  "How does my body feel when I choose freedom?",
  "What relationships do I want to improve this week?",
  "What skill or hobby can I invest in instead?",
  "What boundaries do I need to set for my success?",
  "How has staying clean changed how I see myself?",
  "What is my 'why' — the deep reason I'm doing this?",
];

const COPING_STRATEGIES = [
  {
    title: "The 20-Minute Rule",
    icon: "⏱️",
    desc: "Urges typically peak and pass within 20 minutes. Set a timer and engage in any activity. When the timer goes off, the urge will be weaker or gone.",
    type: "immediate"
  },
  {
    title: "Box Breathing",
    icon: "💨",
    desc: "Breathe in for 4 counts, hold for 4, breathe out for 4, hold for 4. Repeat 4 times. This activates your parasympathetic nervous system and reduces urge intensity.",
    type: "immediate"
  },
  {
    title: "The HALT Check",
    icon: "🛑",
    desc: "Ask yourself: Am I Hungry? Angry? Lonely? Tired? These four states are the most common relapse triggers. Address the underlying need directly.",
    type: "awareness"
  },
  {
    title: "5-4-3-2-1 Grounding",
    icon: "🖐️",
    desc: "Name 5 things you see, 4 you can touch, 3 you hear, 2 you smell, 1 you taste. This pulls your brain back to the present moment and interrupts the urge cycle.",
    type: "immediate"
  },
  {
    title: "Change Your Environment",
    icon: "🚪",
    desc: "Physically move to a different room, go outside, or go to a public place. Urges are often triggered by environment. Changing location breaks the pattern.",
    type: "immediate"
  },
  {
    title: "Cold Shower Protocol",
    icon: "🚿",
    desc: "Take a 2-5 minute cold shower. Cold water shocks the system, reduces cortisol, and floods your body with endorphins. Proven to reduce urge intensity dramatically.",
    type: "immediate"
  },
  {
    title: "Exercise Burst",
    icon: "🏃",
    desc: "Do 20 push-ups, a 10-minute run, or any vigorous movement. Exercise releases natural dopamine and endorphins, directly competing with the urge chemicals.",
    type: "immediate"
  },
  {
    title: "Call Someone",
    icon: "📞",
    desc: "Call a trusted friend, family member, or accountability partner. Simply talking to another human activates your social bonding system and reduces the urge.",
    type: "connection"
  },
  {
    title: "Urge Surfing",
    icon: "🌊",
    desc: "Don't fight the urge — observe it. Imagine it as a wave. Sit with it, breathe, and watch it rise and fall. You are the surfer, not the wave. This is mindfulness in action.",
    type: "mindfulness"
  },
  {
    title: "Write It Out",
    icon: "✍️",
    desc: "Open your journal and write what you're feeling right now. Name the emotion, identify the trigger, write what you truly need. This externalizes the internal storm.",
    type: "reflection"
  },
  {
    title: "Visualize Your Future Self",
    icon: "🔮",
    desc: "Close your eyes. See yourself 90 days from now — confident, clear-headed, free. What does that person look like? Feel like? Act like? Let that image pull you forward.",
    type: "motivation"
  },
  {
    title: "The STOP Technique",
    icon: "✋",
    desc: "S: Stop what you're doing. T: Take a breath. O: Observe what's happening inside. P: Proceed with intention. Four steps to interrupt automatic behavior.",
    type: "awareness"
  },
];

window.AppData = { QUOTES, BENEFITS_TIMELINE, DAILY_REFLECTION_PROMPTS, COPING_STRATEGIES };
