import { create } from 'zustand'

export interface GameState {
  // Health
  playerHealth: number
  botHealth: number
  
  // Game state
  isGameActive: boolean
  currentPrompt: string
  currentWordIndex: number
  
  // Stats
  wpm: number
  accuracy: number
  combo: number
  totalWords: number
  correctWords: number
  
  // Timer
  roundTime: number
  startTime: number | null
  
  // Actions
  punch: () => void
  takeHit: () => void
  resetGame: () => void
  startGame: () => void
  updateTypingStats: (wpm: number, accuracy: number) => void
  advanceWord: () => void
  setPrompt: (prompt: string) => void
  botPunch: () => void
  nextPrompt: () => void
}

const LONG_FIGHTING_PROMPTS = [
  "The quick brown fox jumps over the lazy dog in the boxing ring while the crowd cheers for the epic battle between the typing champion and the robotic opponent who has been programmed to fight back with incredible speed and precision that will test your skills to the absolute limit",
  "Programming is the art of telling another human being what one wants the computer to do through the medium of code that must be written with perfect accuracy and speed in order to defeat the artificial intelligence opponent that stands before you in this digital arena of combat",
  "Type fast and accurately to win this epic boxing match against the robot who has been designed specifically to challenge your typing abilities with complex sentences and difficult words that will push your skills to their absolute maximum potential in this intense battle",
  "Speed and precision are your weapons in this intense typing battle where every keystroke matters and every word must be perfect if you hope to defeat the mechanical opponent who has been programmed with advanced algorithms designed to test your reflexes and accuracy",
  "Every correct word is a powerful punch, every mistake is a painful hit that will damage your health and break your combo streak, so you must maintain perfect focus and concentration throughout this entire battle against the robotic opponent who never tires or makes errors",
  "The keyboard is your boxing glove, words are your ammunition in this intense fight where you must type with incredible speed and accuracy to land devastating blows on your opponent while avoiding the counter-attacks that will come from the artificial intelligence",
  "Focus on accuracy first, then build up your speed for maximum damage as you face off against the robotic challenger who has been designed to test every aspect of your typing abilities including your reflexes, precision, and ability to maintain concentration under pressure",
  "This is a test of your typing skills and reflexes in the ring where you must prove that human intelligence and adaptability can overcome the cold, calculated precision of artificial intelligence through superior speed, accuracy, and the ability to think creatively",
  "Keep your combo going for devastating damage to your opponent by maintaining perfect accuracy and building momentum with each correct word, because the robotic challenger will exploit any weakness and punish any mistakes with ruthless efficiency",
  "The faster you type, the harder you hit in this boxing match where speed and power are directly connected to your typing performance, so you must push yourself to the absolute limit to defeat the artificial intelligence that has been designed to be unbeatable",
  "Round one begins, let's get ready to rumble in the typing arena where you will face the ultimate challenge of your typing abilities against an opponent who has been programmed with every possible advantage and will not stop until you are defeated",
  "In the red corner, we have the typing champion ready to fight with years of experience and natural human intuition that cannot be replicated by any machine, prepared to face the ultimate test of skill and determination",
  "In the blue corner, we have the keyboard warrior prepared for battle with advanced algorithms and perfect precision that has been designed specifically to challenge and defeat human opponents in this digital arena of combat",
  "The bell rings and the fight begins in this epic typing tournament where you must prove that human creativity and adaptability can overcome the cold, calculated efficiency of artificial intelligence through superior performance and determination",
  "Jab, cross, hook, and uppercut with your words in the ring as you deliver devastating combinations that will test the limits of your typing speed and accuracy while facing an opponent who has been designed to be the ultimate challenge",
  "Float like a butterfly, type like a bee in this boxing match where agility and speed are your greatest weapons against an opponent who has been programmed with perfect precision and unlimited stamina",
  "Speed kills in this typing arena where every word matters and every mistake is punished with ruthless efficiency by the artificial intelligence that has been designed to exploit any weakness in your technique",
  "Accuracy is the name of the game in this intense battle where you must maintain perfect precision while typing at maximum speed to defeat an opponent who has been programmed with advanced algorithms designed to test your limits",
  "Build your combo for devastating damage to your opponent by maintaining perfect accuracy and building momentum with each correct word, because the robotic challenger will exploit any weakness and punish any mistakes with ruthless efficiency",
  "The crowd goes wild for perfect typing in the boxing ring as you demonstrate the incredible potential of human skill and determination against an artificial intelligence that has been designed to be the ultimate test of your abilities",
  "This is the main event of the evening in the typing tournament where you will face the greatest challenge of your life against an opponent who has been programmed with every possible advantage and will not stop until you are defeated",
  "Two fighters enter, one typing champion leaves the ring as you face the ultimate test of your abilities against an artificial intelligence that has been designed to push you to your absolute limits and beyond",
  "The keyboard is your weapon of choice in this epic battle where you must prove that human creativity and adaptability can overcome the cold, calculated efficiency of artificial intelligence through superior performance",
  "Words are your ammunition in this intense typing fight where every keystroke matters and every word must be perfect if you hope to defeat the mechanical opponent who has been programmed with advanced algorithms",
  "Type with the fury of a thousand suns in the boxing arena as you unleash the full power of your typing abilities against an opponent who has been designed to test every aspect of your skills and determination",
  "Precision and power in every keystroke of this battle where you must maintain perfect accuracy while typing at maximum speed to defeat an opponent who has been programmed with advanced algorithms designed to test your limits",
  "The ring is set, the challenge is clear, let's fight with everything you have as you face the ultimate test of your typing abilities against an artificial intelligence that has been designed to be unbeatable",
  "Fight for glory, type for victory in this epic match where you must prove that human skill and determination can overcome the cold, calculated precision of artificial intelligence through superior performance",
  "Every word counts in this intense typing boxing battle where you must maintain perfect accuracy and speed to defeat an opponent who has been programmed with advanced algorithms designed to test your absolute limits",
  "The typing tournament reaches its climax in the ring as you face the ultimate challenge of your abilities against an artificial intelligence that has been designed to push you to your absolute maximum potential"
]

export const useGameStore = create<GameState>((set, get) => ({
  // Initial state
  playerHealth: 100,
  botHealth: 100,
  isGameActive: false,
  currentPrompt: LONG_FIGHTING_PROMPTS[0],
  currentWordIndex: 0,
  wpm: 0,
  accuracy: 100,
  combo: 0,
  totalWords: 0,
  correctWords: 0,
  roundTime: 60,
  startTime: null,

  // Actions
  punch: () => {
    const { combo, botHealth } = get()
    // Enhanced damage calculation based on combo and WPM
    const baseDamage = 5
    const comboBonus = Math.floor(combo * 0.8)
    const damage = Math.max(baseDamage, baseDamage + comboBonus)
    const newBotHealth = Math.max(0, botHealth - damage)
    
    set((state) => ({
      botHealth: newBotHealth,
      combo: state.combo + 1,
      correctWords: state.correctWords + 1,
      totalWords: state.totalWords + 1
    }))

    // Bot counter-attack after a short delay
    setTimeout(() => {
      const { playerHealth } = get()
      if (playerHealth > 0) {
        get().botPunch()
      }
    }, 1000 + Math.random() * 2000) // Random delay between 1-3 seconds
  },

  botPunch: () => {
    const { playerHealth } = get()
    const botDamage = 3 + Math.floor(Math.random() * 4) // 3-6 damage
    const newPlayerHealth = Math.max(0, playerHealth - botDamage)
    
    set((state) => ({
      playerHealth: newPlayerHealth,
      combo: 0 // Reset player combo when bot hits
    }))
  },

  takeHit: () => {
    const { playerHealth, combo } = get()
    // Enhanced damage calculation - more punishing for mistakes
    const baseDamage = 4
    const comboPenalty = Math.floor(combo * 0.5) // Higher penalty for breaking combos
    const damage = Math.max(baseDamage, baseDamage + comboPenalty)
    const newPlayerHealth = Math.max(0, playerHealth - damage)
    
    set((state) => ({
      playerHealth: newPlayerHealth,
      combo: 0,
      totalWords: state.totalWords + 1
    }))
  },

  resetGame: () => {
    set({
      playerHealth: 100,
      botHealth: 100,
      isGameActive: false,
      currentPrompt: LONG_FIGHTING_PROMPTS[Math.floor(Math.random() * LONG_FIGHTING_PROMPTS.length)],
      currentWordIndex: 0,
      wpm: 0,
      accuracy: 100,
      combo: 0,
      totalWords: 0,
      correctWords: 0,
      roundTime: 60,
      startTime: null
    })
  },

  startGame: () => {
    set({
      isGameActive: true,
      startTime: Date.now(),
      playerHealth: 100,
      botHealth: 100,
      currentWordIndex: 0,
      wpm: 0,
      accuracy: 100,
      combo: 0,
      totalWords: 0,
      correctWords: 0
    })
  },

  updateTypingStats: (wpm: number, accuracy: number) => {
    set({ wpm, accuracy })
  },

  advanceWord: () => {
    set((state) => {
      const newWordIndex = state.currentWordIndex + 1
      const words = state.currentPrompt.split(' ')
      
      // If we've completed the current prompt, move to the next one
      if (newWordIndex >= words.length) {
        return {
          currentWordIndex: 0,
          currentPrompt: LONG_FIGHTING_PROMPTS[Math.floor(Math.random() * LONG_FIGHTING_PROMPTS.length)]
        }
      }
      
      return {
        currentWordIndex: newWordIndex
      }
    })
  },

  nextPrompt: () => {
    set({
      currentWordIndex: 0,
      currentPrompt: LONG_FIGHTING_PROMPTS[Math.floor(Math.random() * LONG_FIGHTING_PROMPTS.length)]
    })
  },

  setPrompt: (prompt: string) => {
    set({ currentPrompt: prompt })
  }
})) 