import React, { useEffect, useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useGameStore } from '../store/gameStore'
import TypingBox from './TypingBox'

const GameArena: React.FC = () => {
  const {
    playerHealth,
    botHealth,
    isGameActive,
    combo,
    wpm,
    accuracy,
    roundTime,
    startTime,
    resetGame
  } = useGameStore()

  const [timeLeft, setTimeLeft] = useState(roundTime)
  const [showCombo, setShowCombo] = useState(false)
  const [playerPunching, setPlayerPunching] = useState(false)
  const [botPunching, setBotPunching] = useState(false)
  const [botHit, setBotHit] = useState(false)
  const [playerHit, setPlayerHit] = useState(false)
  const [showDamage, setShowDamage] = useState(false)
  const [damageAmount, setDamageAmount] = useState(0)
  const [showPunchEffect, setShowPunchEffect] = useState(false)
  const [showBotDamage, setShowBotDamage] = useState(false)
  const [botDamageAmount, setBotDamageAmount] = useState(0)
  
  // Sound cooldown to prevent overlapping
  const [lastPunchTime, setLastPunchTime] = useState(0)
  const [lastHitTime, setLastHitTime] = useState(0)
  const [lastComboTime, setLastComboTime] = useState(0)
  
  // Background music state
  const [isMusicPlaying, setIsMusicPlaying] = useState(false)
  const [musicVolume, setMusicVolume] = useState(0.3)
  const musicIntervalRef = useRef<number | null>(null)
  const musicStartTimeRef = useRef<number>(0)
  const musicShouldPlayRef = useRef<boolean>(false)
  const musicPatternDuration = 9.6 // seconds (extended pattern)

  // Audio effects
  const playPunchSound = () => {
    console.log('🔊 playPunchSound called')
    
    // Check cooldown (minimum 200ms between sounds)
    const now = Date.now()
    if (now - lastPunchTime < 200) {
      console.log('⏰ Punch sound on cooldown, skipping...')
      return
    }
    setLastPunchTime(now)
    
    try {
      const context = (window as any).audioContext
      if (!context) {
        console.log('❌ No audio context available')
        return
      }

      console.log('✅ Audio context found, state:', context.state)

      // Resume audio context if suspended
      if (context.state === 'suspended') {
        console.log('⏸️ Audio context suspended, resuming...')
        context.resume().then(() => {
          console.log('✅ Audio context resumed for punch sound')
          playPunchSoundInternal(context)
        }).catch((error: any) => {
          console.log('❌ Failed to resume audio context for punch:', error)
        })
        return
      }

      console.log('🎵 Playing punch sound directly...')
      playPunchSoundInternal(context)
    } catch (error) {
      console.log('❌ Failed to play punch sound:', error)
    }
  }

  const playPunchSoundInternal = (context: AudioContext) => {
    try {
      // Add a small delay to ensure the sound plays
      setTimeout(() => {
        const oscillator = context.createOscillator()
        const gainNode = context.createGain()
        
        oscillator.connect(gainNode)
        gainNode.connect(context.destination)
        
        // Punch sound: very distinct high frequency impact
        oscillator.frequency.setValueAtTime(600, context.currentTime)
        oscillator.frequency.setValueAtTime(300, context.currentTime + 0.05)
        oscillator.frequency.setValueAtTime(150, context.currentTime + 0.1)
        oscillator.frequency.setValueAtTime(80, context.currentTime + 0.15)
        
        // Maximum volume and longer duration
        gainNode.gain.setValueAtTime(1.0, context.currentTime)
        gainNode.gain.exponentialRampToValueAtTime(0.01, context.currentTime + 0.4)
        
        oscillator.start(context.currentTime)
        oscillator.stop(context.currentTime + 0.4)
        
        console.log('Punch sound played successfully with delay')
      }, 50) // 50ms delay
    } catch (error) {
      console.log('Failed to play punch sound internally:', error)
    }
  }

  const playHitSound = () => {
    // Check cooldown (minimum 200ms between sounds)
    const now = Date.now()
    if (now - lastHitTime < 200) {
      console.log('⏰ Hit sound on cooldown, skipping...')
      return
    }
    setLastHitTime(now)
    
    try {
      const context = (window as any).audioContext
      if (!context) {
        console.log('No audio context available')
        return
      }

      // Resume audio context if suspended
      if (context.state === 'suspended') {
        context.resume().then(() => {
          console.log('Audio context resumed for hit sound')
          playHitSoundInternal(context)
        }).catch((error: any) => {
          console.log('Failed to resume audio context for hit:', error)
        })
        return
      }

      playHitSoundInternal(context)
    } catch (error) {
      console.log('Failed to play hit sound:', error)
    }
  }

  const playHitSoundInternal = (context: AudioContext) => {
    try {
      const oscillator = context.createOscillator()
      const gainNode = context.createGain()
      
      oscillator.connect(gainNode)
      gainNode.connect(context.destination)
      
      // Hit sound: lower frequency thud (like test sound but different frequency)
      oscillator.frequency.setValueAtTime(300, context.currentTime)
      oscillator.frequency.setValueAtTime(150, context.currentTime + 0.15)
      oscillator.frequency.setValueAtTime(80, context.currentTime + 0.25)
      
      // Use same approach as test sound (which works)
      gainNode.gain.setValueAtTime(1.0, context.currentTime)
      gainNode.gain.exponentialRampToValueAtTime(0.01, context.currentTime + 0.35)
      
      oscillator.start(context.currentTime)
      oscillator.stop(context.currentTime + 0.35)
      
      console.log('Hit sound played successfully')
    } catch (error) {
      console.log('Failed to play hit sound internally:', error)
    }
  }

  // Combo sound effect
  const playComboSound = () => {
    // Check cooldown (minimum 300ms between combo sounds)
    const now = Date.now()
    if (now - lastComboTime < 300) {
      console.log('⏰ Combo sound on cooldown, skipping...')
      return
    }
    setLastComboTime(now)
    
    try {
      const context = (window as any).audioContext
      if (!context) {
        console.log('No audio context available for combo')
        return
      }

      // Resume audio context if suspended
      if (context.state === 'suspended') {
        context.resume().then(() => {
          console.log('Audio context resumed for combo sound')
          playComboSoundInternal(context)
        }).catch((error: any) => {
          console.log('Failed to resume audio context for combo:', error)
        })
        return
      }

      playComboSoundInternal(context)
    } catch (error) {
      console.log('Failed to play combo sound:', error)
    }
  }

  const playComboSoundInternal = (context: AudioContext) => {
    try {
      // Create multiple oscillators for a rich combo sound
      const oscillator1 = context.createOscillator()
      const oscillator2 = context.createOscillator()
      const gainNode1 = context.createGain()
      const gainNode2 = context.createGain()
      
      oscillator1.connect(gainNode1)
      oscillator2.connect(gainNode2)
      gainNode1.connect(context.destination)
      gainNode2.connect(context.destination)
      
      // Combo sound: exciting rising tones
      oscillator1.frequency.setValueAtTime(400, context.currentTime)
      oscillator1.frequency.setValueAtTime(600, context.currentTime + 0.1)
      oscillator1.frequency.setValueAtTime(800, context.currentTime + 0.2)
      
      oscillator2.frequency.setValueAtTime(300, context.currentTime)
      oscillator2.frequency.setValueAtTime(500, context.currentTime + 0.15)
      oscillator2.frequency.setValueAtTime(700, context.currentTime + 0.25)
      
      // Volume envelope for combo sound
      gainNode1.gain.setValueAtTime(0.8, context.currentTime)
      gainNode1.gain.exponentialRampToValueAtTime(0.01, context.currentTime + 0.5)
      
      gainNode2.gain.setValueAtTime(0.6, context.currentTime)
      gainNode2.gain.exponentialRampToValueAtTime(0.01, context.currentTime + 0.5)
      
      oscillator1.start(context.currentTime)
      oscillator2.start(context.currentTime)
      oscillator1.stop(context.currentTime + 0.5)
      oscillator2.stop(context.currentTime + 0.5)
      
      console.log('Combo sound played successfully')
    } catch (error) {
      console.log('Failed to play combo sound internally:', error)
    }
  }

  // KO sound effect for game over
  const playKOSound = () => {
    try {
      const context = (window as any).audioContext
      if (!context) {
        console.log('No audio context available for KO sound')
        return
      }

      // Resume audio context if suspended
      if (context.state === 'suspended') {
        context.resume().then(() => {
          console.log('Audio context resumed for KO sound')
          playKOSoundInternal(context)
        }).catch((error: any) => {
          console.log('Failed to resume audio context for KO:', error)
        })
        return
      }

      playKOSoundInternal(context)
    } catch (error) {
      console.log('Failed to play KO sound:', error)
    }
  }

  const playKOSoundInternal = (context: AudioContext) => {
    try {
      // Create dramatic KO sound with multiple oscillators
      const oscillator1 = context.createOscillator()
      const oscillator2 = context.createOscillator()
      const oscillator3 = context.createOscillator()
      const gainNode1 = context.createGain()
      const gainNode2 = context.createGain()
      const gainNode3 = context.createGain()
      
      oscillator1.connect(gainNode1)
      oscillator2.connect(gainNode2)
      oscillator3.connect(gainNode3)
      gainNode1.connect(context.destination)
      gainNode2.connect(context.destination)
      gainNode3.connect(context.destination)
      
      // Dramatic descending KO sound
      oscillator1.frequency.setValueAtTime(800, context.currentTime)
      oscillator1.frequency.setValueAtTime(400, context.currentTime + 0.5)
      oscillator1.frequency.setValueAtTime(200, context.currentTime + 1.0)
      
      oscillator2.frequency.setValueAtTime(600, context.currentTime)
      oscillator2.frequency.setValueAtTime(300, context.currentTime + 0.5)
      oscillator2.frequency.setValueAtTime(150, context.currentTime + 1.0)
      
      oscillator3.frequency.setValueAtTime(400, context.currentTime)
      oscillator3.frequency.setValueAtTime(200, context.currentTime + 0.5)
      oscillator3.frequency.setValueAtTime(100, context.currentTime + 1.0)
      
      // Volume envelope for dramatic effect
      gainNode1.gain.setValueAtTime(1.0, context.currentTime)
      gainNode1.gain.exponentialRampToValueAtTime(0.01, context.currentTime + 1.5)
      
      gainNode2.gain.setValueAtTime(0.8, context.currentTime)
      gainNode2.gain.exponentialRampToValueAtTime(0.01, context.currentTime + 1.5)
      
      gainNode3.gain.setValueAtTime(0.6, context.currentTime)
      gainNode3.gain.exponentialRampToValueAtTime(0.01, context.currentTime + 1.5)
      
      oscillator1.start(context.currentTime)
      oscillator2.start(context.currentTime)
      oscillator3.start(context.currentTime)
      oscillator1.stop(context.currentTime + 1.5)
      oscillator2.stop(context.currentTime + 1.5)
      oscillator3.stop(context.currentTime + 1.5)
      
      console.log('KO sound played successfully')
    } catch (error) {
      console.log('Failed to play KO sound internally:', error)
    }
  }

  // Victory sound effect for player win
  const playVictorySound = () => {
    try {
      const context = (window as any).audioContext
      if (!context) {
        console.log('No audio context available for victory sound')
        return
      }

      // Resume audio context if suspended
      if (context.state === 'suspended') {
        context.resume().then(() => {
          console.log('Audio context resumed for victory sound')
          playVictorySoundInternal(context)
        }).catch((error: any) => {
          console.log('Failed to resume audio context for victory:', error)
        })
        return
      }

      playVictorySoundInternal(context)
    } catch (error) {
      console.log('Failed to play victory sound:', error)
    }
  }

  const playVictorySoundInternal = (context: AudioContext) => {
    try {
      // Create triumphant victory sound
      const oscillator1 = context.createOscillator()
      const oscillator2 = context.createOscillator()
      const oscillator3 = context.createOscillator()
      const gainNode1 = context.createGain()
      const gainNode2 = context.createGain()
      const gainNode3 = context.createGain()
      
      oscillator1.connect(gainNode1)
      oscillator2.connect(gainNode2)
      oscillator3.connect(gainNode3)
      gainNode1.connect(context.destination)
      gainNode2.connect(context.destination)
      gainNode3.connect(context.destination)
      
      // Triumphant ascending victory sound
      oscillator1.frequency.setValueAtTime(440, context.currentTime)    // A4
      oscillator1.frequency.setValueAtTime(554, context.currentTime + 0.2)  // C#5
      oscillator1.frequency.setValueAtTime(659, context.currentTime + 0.4)  // E5
      oscillator1.frequency.setValueAtTime(880, context.currentTime + 0.6)  // A5
      
      oscillator2.frequency.setValueAtTime(330, context.currentTime)    // E4
      oscillator2.frequency.setValueAtTime(415, context.currentTime + 0.2)  // G#4
      oscillator2.frequency.setValueAtTime(494, context.currentTime + 0.4)  // B4
      oscillator2.frequency.setValueAtTime(659, context.currentTime + 0.6)  // E5
      
      oscillator3.frequency.setValueAtTime(220, context.currentTime)    // A3
      oscillator3.frequency.setValueAtTime(277, context.currentTime + 0.2)  // C#4
      oscillator3.frequency.setValueAtTime(330, context.currentTime + 0.4)  // E4
      oscillator3.frequency.setValueAtTime(440, context.currentTime + 0.6)  // A4
      
      // Volume envelope for victory effect
      gainNode1.gain.setValueAtTime(0.8, context.currentTime)
      gainNode1.gain.exponentialRampToValueAtTime(0.01, context.currentTime + 1.0)
      
      gainNode2.gain.setValueAtTime(0.6, context.currentTime)
      gainNode2.gain.exponentialRampToValueAtTime(0.01, context.currentTime + 1.0)
      
      gainNode3.gain.setValueAtTime(0.4, context.currentTime)
      gainNode3.gain.exponentialRampToValueAtTime(0.01, context.currentTime + 1.0)
      
      oscillator1.start(context.currentTime)
      oscillator2.start(context.currentTime)
      oscillator3.start(context.currentTime)
      oscillator1.stop(context.currentTime + 1.0)
      oscillator2.stop(context.currentTime + 1.0)
      oscillator3.stop(context.currentTime + 1.0)
      
      console.log('Victory sound played successfully')
    } catch (error) {
      console.log('Failed to play victory sound internally:', error)
    }
  }

  // Background music functions
  const playBackgroundMusic = () => {
    try {
      const context = (window as any).audioContext
      if (!context) {
        console.log('No audio context available for music')
        return
      }

      if (isMusicPlaying) {
        console.log('Music already playing')
        return
      }

      musicShouldPlayRef.current = true

      // Resume audio context if suspended
      if (context.state === 'suspended') {
        context.resume().then(() => {
          console.log('Audio context resumed for music')
          startBackgroundMusic(context)
        }).catch((error: any) => {
          console.log('Failed to resume audio context for music:', error)
        })
        return
      }

      startBackgroundMusic(context)
    } catch (error) {
      console.log('Failed to play background music:', error)
    }
  }

  const startBackgroundMusic = (context: AudioContext) => {
    try {
      // Record the start time for continuous scheduling
      if (musicStartTimeRef.current === 0) {
        musicStartTimeRef.current = context.currentTime
      }

      // Create a music note with precise timing
      const createMusicNote = (frequency: number, startTime: number, duration: number) => {
        const oscillator = context.createOscillator()
        const gainNode = context.createGain()
        
        oscillator.connect(gainNode)
        gainNode.connect(context.destination)
        
        oscillator.frequency.setValueAtTime(frequency, startTime)
        gainNode.gain.setValueAtTime(musicVolume, startTime)
        gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + duration)
        
        oscillator.start(startTime)
        oscillator.stop(startTime + duration)
      }

      // Boxing ring music pattern - extended for longer continuous play
      const musicPattern = [
        // First phrase
        { freq: 220, time: 0, dur: 0.4 },    // A3
        { freq: 330, time: 0.4, dur: 0.4 },  // E4
        { freq: 440, time: 0.8, dur: 0.4 },  // A4
        { freq: 330, time: 1.2, dur: 0.4 },  // E4
        
        // Second phrase
        { freq: 220, time: 1.6, dur: 0.4 },  // A3
        { freq: 330, time: 2.0, dur: 0.4 },  // E4
        { freq: 440, time: 2.4, dur: 0.4 },  // A4
        { freq: 550, time: 2.8, dur: 0.4 },  // C#5
        
        // Third phrase (variation)
        { freq: 196, time: 3.2, dur: 0.4 },  // G3
        { freq: 294, time: 3.6, dur: 0.4 },  // D4
        { freq: 392, time: 4.0, dur: 0.4 },  // G4
        { freq: 294, time: 4.4, dur: 0.4 },  // D4
        
        // Fourth phrase (return to theme)
        { freq: 220, time: 4.8, dur: 0.4 },  // A3
        { freq: 330, time: 5.2, dur: 0.4 },  // E4
        { freq: 440, time: 5.6, dur: 0.4 },  // A4
        { freq: 330, time: 6.0, dur: 0.4 },  // E4
        
        // Fifth phrase (extension)
        { freq: 196, time: 6.4, dur: 0.4 },  // G3
        { freq: 330, time: 6.8, dur: 0.4 },  // E4
        { freq: 440, time: 7.2, dur: 0.4 },  // A4
        { freq: 550, time: 7.6, dur: 0.4 },  // C#5
        
        // Sixth phrase (finale)
        { freq: 220, time: 8.0, dur: 0.4 },  // A3
        { freq: 330, time: 8.4, dur: 0.4 },  // E4
        { freq: 440, time: 8.8, dur: 0.4 },  // A4
        { freq: 330, time: 9.2, dur: 0.4 },  // E4
      ]

      // Calculate how many complete patterns have passed
      const currentTime = context.currentTime
      const elapsedTime = currentTime - musicStartTimeRef.current
      const patternCount = Math.floor(elapsedTime / musicPatternDuration)
      const nextPatternStart = musicStartTimeRef.current + (patternCount + 1) * musicPatternDuration

      // Schedule the next pattern to start exactly when the current one ends
      musicPattern.forEach(note => {
        const absoluteStartTime = nextPatternStart + note.time
        createMusicNote(note.freq, absoluteStartTime, note.dur)
      })

      setIsMusicPlaying(true)
      console.log(`🎵 Background music scheduled pattern ${patternCount + 1} at ${nextPatternStart.toFixed(2)}s`)

      // Schedule the next pattern well before this one ends to ensure seamless looping
      const timeUntilNextPattern = (nextPatternStart + musicPatternDuration) - currentTime
      const scheduleTime = Math.max(100, timeUntilNextPattern * 1000 - 1000) // Schedule 1 second before pattern ends

      if (musicIntervalRef.current) {
        clearTimeout(musicIntervalRef.current)
      }
      
      musicIntervalRef.current = setTimeout(() => {
        // Continue playing the next pattern only if music should still be playing
        if (musicShouldPlayRef.current) {
          console.log('🔄 Scheduling next music pattern...')
          startBackgroundMusic(context)
        } else {
          console.log('⏹️ Music stopped, not scheduling next pattern')
        }
      }, scheduleTime)

    } catch (error) {
      console.log('❌ Failed to start background music:', error)
    }
  }

  const stopBackgroundMusic = () => {
    console.log('⏹️ Music stopped, clearing interval')
    setIsMusicPlaying(false)
    musicShouldPlayRef.current = false
    if (musicIntervalRef.current) {
      clearTimeout(musicIntervalRef.current)
      musicIntervalRef.current = null
    }
    musicStartTimeRef.current = 0 // Reset start time
  }

  const toggleBackgroundMusic = () => {
    if (isMusicPlaying) {
      stopBackgroundMusic()
    } else {
      playBackgroundMusic()
    }
  }

  const adjustMusicVolume = (newVolume: number) => {
    setMusicVolume(Math.max(0, Math.min(1, newVolume)))
  }

  // Test sound function
  const playTestSound = () => {
    try {
      const context = (window as any).audioContext
      if (!context) {
        console.log('No audio context available for test')
        return
      }

      const oscillator = context.createOscillator()
      const gainNode = context.createGain()
      
      oscillator.connect(gainNode)
      gainNode.connect(context.destination)
      
      // Simple test beep
      oscillator.frequency.setValueAtTime(800, context.currentTime)
      gainNode.gain.setValueAtTime(1.0, context.currentTime)
      gainNode.gain.exponentialRampToValueAtTime(0.01, context.currentTime + 0.5)
      
      oscillator.start(context.currentTime)
      oscillator.stop(context.currentTime + 0.5)
      
      console.log('TEST SOUND PLAYED - You should hear a loud beep!')
    } catch (error) {
      console.log('Failed to play test sound:', error)
    }
  }

  // Make test sound globally accessible for debugging
  ;(window as any).playTestSound = playTestSound
  ;(window as any).PlayTestSound = playTestSound
  ;(window as any).testSound = playTestSound
  ;(window as any).TestSound = playTestSound
  
  // Make punch and hit sounds globally accessible for testing
  ;(window as any).playPunchSound = playPunchSound
  ;(window as any).playHitSound = playHitSound
  
  // Make combo and music functions globally accessible
  ;(window as any).playComboSound = playComboSound
  ;(window as any).toggleBackgroundMusic = toggleBackgroundMusic
  ;(window as any).playBackgroundMusic = playBackgroundMusic
  ;(window as any).stopBackgroundMusic = stopBackgroundMusic
  ;(window as any).adjustMusicVolume = adjustMusicVolume
  
  // Make KO sound globally accessible
  ;(window as any).playKOSound = playKOSound
  
  // Make victory sound globally accessible
  ;(window as any).playVictorySound = playVictorySound

  // Initialize audio context immediately when component mounts
  useEffect(() => {
    if (typeof window !== 'undefined' && !(window as any).audioContext) {
      try {
        const context = new (window.AudioContext || (window as any).webkitAudioContext)()
        ;(window as any).audioContext = context
        ;(window as any).audioInitialized = true
        console.log('Audio context initialized on component mount')
        
        // Start background music automatically after a short delay
        setTimeout(() => {
          if (!isMusicPlaying) {
            console.log('🎵 Starting background music automatically...')
            playBackgroundMusic()
          }
        }, 1000)
      } catch (error) {
        console.log('Failed to initialize audio context on mount:', error)
      }
    }
    
    // Cleanup interval on unmount
    return () => {
      if (musicIntervalRef.current) {
        clearTimeout(musicIntervalRef.current)
        musicIntervalRef.current = null
      }
    }
  }, [])

  // Fallback effect to ensure music keeps playing
  useEffect(() => {
    if (isMusicPlaying) {
      // Check every 10 seconds if music is still playing, restart if needed
      const musicCheckInterval = setInterval(() => {
        const context = (window as any).audioContext
        if (context && context.state === 'running' && musicShouldPlayRef.current) {
          // Music should be playing, but let's make sure the next pattern is scheduled
          if (!musicIntervalRef.current) {
            console.log('🔄 Music check: Restarting background music...')
            startBackgroundMusic(context)
          }
        }
      }, 10000)

      return () => clearInterval(musicCheckInterval)
    }
  }, [isMusicPlaying])

  // Handle user interaction to resume audio context
  useEffect(() => {
    const handleUserInteraction = () => {
      const context = (window as any).audioContext
      if (context && context.state === 'suspended') {
        console.log('👆 User interaction detected, resuming audio context...')
        context.resume().then(() => {
          console.log('✅ Audio context resumed from user interaction')
          // If music should be playing but isn't, restart it
          if (musicShouldPlayRef.current && !musicIntervalRef.current) {
            console.log('🎵 Restarting music after user interaction...')
            startBackgroundMusic(context)
          }
        }).catch((error: any) => {
          console.log('❌ Failed to resume audio context:', error)
        })
      }
    }

    // Listen for any user interaction
    document.addEventListener('click', handleUserInteraction)
    document.addEventListener('keydown', handleUserInteraction)
    document.addEventListener('touchstart', handleUserInteraction)

    return () => {
      document.removeEventListener('click', handleUserInteraction)
      document.removeEventListener('keydown', handleUserInteraction)
      document.removeEventListener('touchstart', handleUserInteraction)
    }
  }, [isMusicPlaying])

  // Timer effect
  useEffect(() => {
    if (!isGameActive || !startTime) return

    const interval = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startTime) / 1000)
      const remaining = Math.max(0, roundTime - elapsed)
      setTimeLeft(remaining)

      if (remaining <= 0) {
        // Game over
        clearInterval(interval)
      }
    }, 1000)

    return () => clearInterval(interval)
  }, [isGameActive, startTime, roundTime])

  // Combo animation effect
  useEffect(() => {
    if (combo > 0 && combo % 3 === 0) {
      setShowCombo(true)
      // Play combo sound for special combos
      playComboSound()
      const timer = setTimeout(() => setShowCombo(false), 1000)
      return () => clearTimeout(timer)
    }
  }, [combo])

  // Player punch animation effect
  useEffect(() => {
    if (combo > 0) {
      console.log('🎯 Combo increased to:', combo, '- Playing punch sound!')
      setPlayerPunching(true)
      setBotHit(true)
      setShowPunchEffect(true)
      
      // Play punch sound
      playPunchSound()
      
      // Calculate damage for display
      const baseDamage = 5
      const comboBonus = Math.floor((combo - 1) * 0.8)
      const damage = Math.max(baseDamage, baseDamage + comboBonus)
      setDamageAmount(damage)
      setShowDamage(true)
      
      setTimeout(() => {
        setPlayerPunching(false)
        setBotHit(false)
        setShowDamage(false)
        setShowPunchEffect(false)
      }, 800) // Increased from 300ms to 800ms for slower animation
    }
  }, [combo])

  // Bot punch animation effect (triggered by botPunch in store)
  useEffect(() => {
    const handleBotPunch = () => {
      setBotPunching(true)
      setPlayerHit(true)
      
      // Play hit sound
      playHitSound()
      
      // Calculate bot damage for display
      const botDamage = 3 + Math.floor(Math.random() * 4)
      setBotDamageAmount(botDamage)
      setShowBotDamage(true)
      
      setTimeout(() => {
        setBotPunching(false)
        setPlayerHit(false)
        setShowBotDamage(false)
      }, 800) // Increased from 300ms to 800ms for slower animation
    }

    // Listen for bot punch events
    const interval = setInterval(() => {
      if (isGameActive && playerHealth > 0 && botHealth > 0) {
        // Random bot attacks
        if (Math.random() < 0.02) { // 2% chance per second
          handleBotPunch()
        }
      }
    }, 1000)

    return () => clearInterval(interval)
  }, [isGameActive, playerHealth, botHealth])

  const isGameOver = playerHealth <= 0 || botHealth <= 0 || timeLeft <= 0
  const playerWon = botHealth <= 0
  const botWon = playerHealth <= 0 || timeLeft <= 0

  // Game over effect with KO sound
  useEffect(() => {
    if (isGameOver) {
      // Stop background music when game ends
      stopBackgroundMusic()
      
      // Play appropriate sound based on winner
      if (playerWon) {
        playVictorySound()
      } else {
        playKOSound()
      }
    }
  }, [isGameOver])

  // Restart music when game resets
  useEffect(() => {
    if (!isGameOver && !isGameActive && !musicShouldPlayRef.current) {
      // Game has been reset, restart background music
      console.log('🔄 Game reset detected, restarting background music...')
      setTimeout(() => {
        playBackgroundMusic()
      }, 500)
    }
  }, [isGameOver, isGameActive])

  // Character components
  const PlayerCharacter = () => (
    <motion.div
      className="relative"
      animate={playerPunching ? { x: [0, 60, 0] } : playerHit ? { x: [0, -40, 0] } : {}}
      transition={{ duration: 0.8 }} // Increased from 0.3 to 0.8
    >
      {/* Player Character - Enhanced Design */}
      <div className="w-24 h-56 bg-gradient-to-b from-blue-600 to-blue-800 rounded-t-full relative">
        {/* Head - Enhanced Side Profile */}
        <motion.div 
          className="w-16 h-20 bg-yellow-300 rounded-full absolute -top-10 left-4 border-4 border-yellow-200 shadow-lg"
          animate={playerHit ? { x: [-3, 3, -3], y: [-2, 2, -2] } : {}}
          transition={{ duration: 0.1, repeat: 3 }}
        >
          {/* Hair */}
          <div className="w-14 h-6 bg-brown-600 rounded-full absolute -top-2 left-1"></div>
          {/* Single Eye for Side Profile */}
          <div className="w-4 h-4 bg-black rounded-full absolute top-6 left-3 shadow-inner"></div>
          <div className="w-1 h-1 bg-white rounded-full absolute top-7 left-4"></div>
          {/* Eyebrow */}
          <div className="w-5 h-1 bg-black rounded-full absolute top-4 left-2"></div>
          {/* Nose */}
          <div className="w-3 h-3 bg-orange-400 rounded-full absolute top-8 left-8 shadow-md"></div>
          {/* Mouth */}
          <div className="w-5 h-2 bg-red-500 rounded-full absolute bottom-6 left-4"></div>
          {/* Ear */}
          <div className="w-3 h-6 bg-yellow-200 rounded-full absolute top-6 -right-1"></div>
        </motion.div>
        
        {/* Body - Enhanced */}
        <div className="w-16 h-28 bg-blue-700 rounded-t-full absolute top-10 left-4 shadow-lg">
          {/* Shirt */}
          <div className="w-14 h-20 bg-white rounded-t-full absolute top-2 left-1 border-2 border-blue-600"></div>
          {/* Arms in boxing stance - Enhanced */}
          <motion.div 
            className="w-5 h-20 bg-yellow-300 rounded-full absolute -left-2 top-6 origin-bottom shadow-md"
            animate={playerPunching ? { rotate: [0, -95, 0] } : { rotate: -20 }}
            transition={{ duration: 0.8, ease: "easeInOut" }} // Increased from 0.3 to 0.8
          ></motion.div>
          <motion.div 
            className="w-5 h-20 bg-yellow-300 rounded-full absolute -right-2 top-6 origin-bottom shadow-md"
            animate={playerPunching ? { rotate: [0, 95, 0] } : { rotate: 20 }}
            transition={{ duration: 0.8, ease: "easeInOut" }} // Increased from 0.3 to 0.8
          ></motion.div>
          
          {/* Boxing Gloves - Enhanced Design */}
          <motion.div 
            className="relative"
            animate={playerPunching ? { x: [0, 90, 0], y: [0, -30, 0], scale: [1, 1.6, 1] } : {}}
            transition={{ duration: 0.8, ease: "easeInOut" }} // Increased from 0.3 to 0.8
          >
            {/* Lead Glove */}
            <div className="w-12 h-12 bg-red-500 rounded-full absolute -left-6 bottom-0 border-3 border-red-600 shadow-xl">
              {/* Glove stitching */}
              <div className="w-8 h-1 bg-red-400 rounded-full absolute top-3 left-2"></div>
              <div className="w-8 h-1 bg-red-400 rounded-full absolute top-6 left-2"></div>
              <div className="w-8 h-1 bg-red-400 rounded-full absolute top-9 left-2"></div>
              {/* Glove highlights */}
              <div className="w-3 h-3 bg-red-300 rounded-full absolute top-2 left-2"></div>
              <div className="w-2 h-2 bg-red-300 rounded-full absolute bottom-2 right-2"></div>
              {/* Glove brand */}
              <div className="w-4 h-2 bg-white rounded absolute top-1 left-4 text-xs text-center text-black font-bold">KO</div>
            </div>
          </motion.div>
          
          <motion.div 
            className="relative"
            animate={playerPunching ? { x: [0, 70, 0], y: [0, -25, 0], scale: [1, 1.4, 1] } : {}}
            transition={{ duration: 0.8, ease: "easeInOut" }} // Increased from 0.3 to 0.8
          >
            {/* Rear Glove */}
            <div className="w-10 h-10 bg-red-500 rounded-full absolute -right-5 bottom-2 border-3 border-red-600 shadow-lg">
              {/* Glove stitching */}
              <div className="w-6 h-1 bg-red-400 rounded-full absolute top-2 left-2"></div>
              <div className="w-6 h-1 bg-red-400 rounded-full absolute top-5 left-2"></div>
              <div className="w-6 h-1 bg-red-400 rounded-full absolute top-8 left-2"></div>
              {/* Glove highlights */}
              <div className="w-2 h-2 bg-red-300 rounded-full absolute top-1 left-1"></div>
              <div className="w-1 h-1 bg-red-300 rounded-full absolute bottom-1 right-1"></div>
            </div>
          </motion.div>
        </div>
        
        {/* Legs - Enhanced */}
        <div className="w-7 h-20 bg-blue-900 rounded-full absolute bottom-0 left-4 shadow-lg"></div>
        <div className="w-7 h-20 bg-blue-900 rounded-full absolute bottom-0 right-4 shadow-lg"></div>
        
        {/* Boxing Shorts */}
        <div className="w-18 h-12 bg-red-600 rounded-t-full absolute bottom-16 left-3 border-2 border-red-700 shadow-md">
          <div className="w-4 h-1 bg-white rounded-full absolute top-2 left-2"></div>
          <div className="w-4 h-1 bg-white rounded-full absolute top-4 left-2"></div>
        </div>
        
        {/* Boxing Shoes - Enhanced */}
        <div className="w-12 h-8 bg-black rounded-full absolute -bottom-3 left-4 border-2 border-gray-800 shadow-xl">
          <div className="w-8 h-1 bg-white rounded-full absolute top-2 left-2"></div>
          <div className="w-6 h-1 bg-white rounded-full absolute top-4 left-3"></div>
        </div>
        <div className="w-12 h-8 bg-black rounded-full absolute -bottom-3 right-4 border-2 border-gray-800 shadow-xl">
          <div className="w-8 h-1 bg-white rounded-full absolute top-2 left-2"></div>
          <div className="w-6 h-1 bg-white rounded-full absolute top-4 left-3"></div>
        </div>
      </div>
      
      {/* Name Tag */}
      <div className="absolute -top-2 -right-2 bg-red-500 text-white text-xs px-3 py-1 rounded-full font-bold shadow-lg">
        YOU
      </div>

      {/* Player Damage Display */}
      <AnimatePresence>
        {showBotDamage && (
          <motion.div
            className="absolute -top-8 left-1/2 transform -translate-x-1/2 text-red-500 font-bold text-xl"
            initial={{ opacity: 0, y: 0 }}
            animate={{ opacity: 1, y: -20 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          >
            -{botDamageAmount}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )

  const BotCharacter = () => (
    <motion.div
      className="relative scale-x-[-1]" // Flip the bot to face the player
      animate={botHit ? { x: [-5, 5, -5] } : botPunching ? { x: [0, -60, 0] } : {}}
      transition={{ duration: 0.8, repeat: botHit ? 2 : 0 }} // Increased from 0.3 to 0.8
    >
      {/* Bot Character - Enhanced Design */}
      <div className="w-24 h-56 bg-gradient-to-b from-red-600 to-red-800 rounded-t-full relative">
        {/* Head - Enhanced Side Profile */}
        <motion.div 
          className="w-16 h-20 bg-gray-400 rounded-full absolute -top-10 left-4 border-4 border-gray-300 shadow-lg"
          animate={botHit ? { x: [-3, 3, -3], y: [-2, 2, -2] } : {}}
          transition={{ duration: 0.1, repeat: 3 }}
        >
          {/* Robot Helmet */}
          <div className="w-14 h-8 bg-gray-600 rounded-full absolute -top-1 left-1 border-2 border-gray-500"></div>
          {/* Single Robot Eye for Side Profile */}
          <div className="w-5 h-5 bg-red-500 rounded-full absolute top-6 left-3 animate-pulse shadow-lg">
            <div className="w-2 h-2 bg-white rounded-full absolute top-1 left-1"></div>
          </div>
          {/* Robot Eyebrow */}
          <div className="w-6 h-1 bg-gray-600 rounded-full absolute top-4 left-2"></div>
          {/* Robot Nose */}
          <div className="w-3 h-3 bg-gray-600 rounded-full absolute top-8 left-8 shadow-md"></div>
          {/* Robot Mouth */}
          <div className="w-6 h-2 bg-gray-600 rounded-full absolute bottom-6 left-3"></div>
          {/* Robot Ear */}
          <div className="w-3 h-6 bg-gray-300 rounded-full absolute top-6 -right-1"></div>
          {/* Robot Antenna */}
          <div className="w-1 h-4 bg-gray-600 rounded-full absolute -top-2 left-8"></div>
          <div className="w-2 h-2 bg-red-500 rounded-full absolute -top-2 left-7 animate-pulse"></div>
        </motion.div>
        
        {/* Body - Enhanced */}
        <div className="w-16 h-28 bg-red-700 rounded-t-full absolute top-10 left-4 shadow-lg">
          {/* Robot Armor */}
          <div className="w-14 h-20 bg-gray-600 rounded-t-full absolute top-2 left-1 border-2 border-red-600">
            <div className="w-8 h-1 bg-gray-500 rounded-full absolute top-4 left-3"></div>
            <div className="w-8 h-1 bg-gray-500 rounded-full absolute top-8 left-3"></div>
            <div className="w-8 h-1 bg-gray-500 rounded-full absolute top-12 left-3"></div>
          </div>
          {/* Arms in boxing stance - Enhanced */}
          <motion.div 
            className="w-5 h-20 bg-gray-400 rounded-full absolute -left-2 top-6 origin-bottom shadow-md"
            animate={botPunching ? { rotate: [20, -95, 20] } : { rotate: 20 }}
            transition={{ duration: 0.8, ease: "easeInOut" }} // Increased from 0.3 to 0.8
          ></motion.div>
          <motion.div 
            className="w-5 h-20 bg-gray-400 rounded-full absolute -right-2 top-6 origin-bottom shadow-md"
            animate={botPunching ? { rotate: [-20, 95, -20] } : { rotate: -20 }}
            transition={{ duration: 0.8, ease: "easeInOut" }} // Increased from 0.3 to 0.8
          ></motion.div>
          
          {/* Boxing Gloves - Enhanced Design */}
          <motion.div 
            className="relative"
            animate={botPunching ? { x: [0, -90, 0], y: [0, -30, 0], scale: [1, 1.6, 1] } : {}}
            transition={{ duration: 0.8, ease: "easeInOut" }} // Increased from 0.3 to 0.8
          >
            {/* Lead Glove */}
            <div className="w-12 h-12 bg-gray-600 rounded-full absolute -left-6 bottom-0 border-3 border-gray-700 shadow-xl">
              {/* Glove stitching */}
              <div className="w-8 h-1 bg-gray-500 rounded-full absolute top-3 left-2"></div>
              <div className="w-8 h-1 bg-gray-500 rounded-full absolute top-6 left-2"></div>
              <div className="w-8 h-1 bg-gray-500 rounded-full absolute top-9 left-2"></div>
              {/* Glove highlights */}
              <div className="w-3 h-3 bg-gray-400 rounded-full absolute top-2 left-2"></div>
              <div className="w-2 h-2 bg-gray-400 rounded-full absolute bottom-2 right-2"></div>
              {/* Glove brand */}
              <div className="w-4 h-2 bg-red-500 rounded absolute top-1 left-4 text-xs text-center text-white font-bold">AI</div>
            </div>
          </motion.div>
          
          <motion.div 
            className="relative"
            animate={botPunching ? { x: [0, -70, 0], y: [0, -25, 0], scale: [1, 1.4, 1] } : {}}
            transition={{ duration: 0.8, ease: "easeInOut" }} // Increased from 0.3 to 0.8
          >
            {/* Rear Glove */}
            <div className="w-10 h-10 bg-gray-600 rounded-full absolute -right-5 bottom-2 border-3 border-gray-700 shadow-lg">
              {/* Glove stitching */}
              <div className="w-6 h-1 bg-gray-500 rounded-full absolute top-2 left-2"></div>
              <div className="w-6 h-1 bg-gray-500 rounded-full absolute top-5 left-2"></div>
              <div className="w-6 h-1 bg-gray-500 rounded-full absolute top-8 left-2"></div>
              {/* Glove highlights */}
              <div className="w-2 h-2 bg-gray-400 rounded-full absolute top-1 left-1"></div>
              <div className="w-1 h-1 bg-gray-400 rounded-full absolute bottom-1 right-1"></div>
            </div>
          </motion.div>
        </div>
        
        {/* Legs - Enhanced */}
        <div className="w-7 h-20 bg-red-900 rounded-full absolute bottom-0 left-4 shadow-lg"></div>
        <div className="w-7 h-20 bg-red-900 rounded-full absolute bottom-0 right-4 shadow-lg"></div>
        
        {/* Robot Shorts */}
        <div className="w-18 h-12 bg-gray-700 rounded-t-full absolute bottom-16 left-3 border-2 border-gray-800 shadow-md">
          <div className="w-4 h-1 bg-gray-500 rounded-full absolute top-2 left-2"></div>
          <div className="w-4 h-1 bg-gray-500 rounded-full absolute top-4 left-2"></div>
        </div>
        
        {/* Robot Shoes - Enhanced */}
        <div className="w-12 h-8 bg-gray-800 rounded-full absolute -bottom-3 left-4 border-2 border-gray-900 shadow-xl">
          <div className="w-8 h-1 bg-gray-600 rounded-full absolute top-2 left-2"></div>
          <div className="w-6 h-1 bg-gray-600 rounded-full absolute top-4 left-3"></div>
        </div>
        <div className="w-12 h-8 bg-gray-800 rounded-full absolute -bottom-3 right-4 border-2 border-gray-900 shadow-xl">
          <div className="w-8 h-1 bg-gray-600 rounded-full absolute top-2 left-2"></div>
          <div className="w-6 h-1 bg-gray-600 rounded-full absolute top-4 left-3"></div>
        </div>
      </div>
      
      {/* Name Tag */}
      <div className="absolute -top-2 -right-2 bg-red-500 text-white text-xs px-3 py-1 rounded-full font-bold shadow-lg">
        BOT
      </div>

      {/* Bot Damage Display */}
      <AnimatePresence>
        {showDamage && (
          <motion.div
            className="absolute -top-8 left-1/2 transform -translate-x-1/2 text-red-500 font-bold text-xl"
            initial={{ opacity: 0, y: 0 }}
            animate={{ opacity: 1, y: -20 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          >
            -{damageAmount}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Punch Impact Effect */}
      <AnimatePresence>
        {showPunchEffect && (
          <motion.div
            className="absolute -left-4 -top-4 w-8 h-8 bg-yellow-400 rounded-full opacity-80"
            initial={{ scale: 0, opacity: 1 }}
            animate={{ scale: 2, opacity: 0 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ duration: 0.8 }} // Increased from 0.3 to 0.8
          />
        )}
      </AnimatePresence>
    </motion.div>
  )

  const HealthBar = ({ health, isPlayer }: { health: number; isPlayer: boolean }) => (
    <div className="w-full bg-gray-700 rounded-full h-4 overflow-hidden border-2 border-gray-600">
      <motion.div
        className={`h-full rounded-full ${
          isPlayer ? 'bg-green-500' : 'bg-red-500'
        }`}
        initial={{ width: '100%' }}
        animate={{ width: `${health}%` }}
        transition={{ duration: 0.3 }}
      />
    </div>
  )

  return (
    <div className="w-full max-w-6xl mx-auto">
      {/* Game Header */}
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-white mb-2">🥊 Keyboard Knockout</h1>
        <p className="text-gray-300">Type fast and accurately to win the boxing match!</p>
        <div className="mt-4 flex justify-center gap-4">
          <button
            onClick={playTestSound}
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-semibold transition-colors"
          >
            🔊 Test Sound
          </button>
          <button
            onClick={toggleBackgroundMusic}
            className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
              isMusicPlaying 
                ? 'bg-red-600 hover:bg-red-700 text-white' 
                : 'bg-blue-600 hover:bg-blue-700 text-white'
            }`}
          >
            {isMusicPlaying ? '🔇 Stop Music' : '🎵 Start Music'}
          </button>
        </div>
        <div className="mt-2 flex justify-center items-center gap-2">
          <span className="text-gray-300 text-sm">Music Volume:</span>
          <input
            type="range"
            min="0"
            max="1"
            step="0.1"
            value={musicVolume}
            onChange={(e) => adjustMusicVolume(parseFloat(e.target.value))}
            className="w-24 h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer"
          />
          <span className="text-gray-300 text-sm">{Math.round(musicVolume * 100)}%</span>
        </div>
      </div>

      {/* Boxing Ring */}
      <div className="bg-gradient-to-br from-yellow-800 to-yellow-900 rounded-3xl p-8 border-4 border-yellow-600 shadow-2xl relative overflow-hidden">
        {/* Ring Ropes */}
        <div className="absolute top-0 left-0 right-0 h-2 bg-red-600"></div>
        <div className="absolute top-4 left-0 right-0 h-2 bg-white"></div>
        <div className="absolute top-8 left-0 right-0 h-2 bg-blue-600"></div>
        
        {/* Ring Corner Posts */}
        <div className="absolute top-0 left-0 w-4 h-4 bg-red-600 rounded-full"></div>
        <div className="absolute top-0 right-0 w-4 h-4 bg-red-600 rounded-full"></div>
        
        {/* Timer and Status */}
        <div className="flex justify-between items-center mb-6 relative z-10">
          <div className="bg-white/10 backdrop-blur-sm rounded-lg px-4 py-2">
            <div className="text-white text-sm">Time Left</div>
            <div className={`text-2xl font-bold ${timeLeft <= 10 ? 'text-red-400' : 'text-white'}`}>
              {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
            </div>
          </div>
          
          <div className="bg-white/10 backdrop-blur-sm rounded-lg px-4 py-2">
            <div className="text-white text-sm">Round</div>
            <div className="text-2xl font-bold text-white">1</div>
          </div>
        </div>

        {/* Fighters - True face to face positioning */}
        <div className="flex justify-center items-end mb-8 relative z-10 gap-0">
          {/* Player Side */}
          <div className="text-center">
            <PlayerCharacter />
            <div className="mt-4 w-40">
              <HealthBar health={playerHealth} isPlayer={true} />
              <div className="text-white text-sm mt-1">{playerHealth}%</div>
            </div>
          </div>

          {/* VS */}
          <div className="text-center self-center mx-4">
            <div className="text-6xl text-white font-bold mb-4 drop-shadow-lg">VS</div>
            <div className="bg-white/10 backdrop-blur-sm rounded-lg px-6 py-3">
              <div className="text-white text-sm">Combo</div>
              <div className="text-yellow-400 text-2xl font-bold">{combo}</div>
            </div>
          </div>

          {/* Bot Side */}
          <div className="text-center">
            <BotCharacter />
            <div className="mt-4 w-40">
              <HealthBar health={botHealth} isPlayer={false} />
              <div className="text-white text-sm mt-1">{botHealth}%</div>
            </div>
          </div>
        </div>

        {/* Combo Animation */}
        <AnimatePresence>
          {showCombo && (
            <motion.div
              className="absolute inset-0 flex items-center justify-center pointer-events-none z-20"
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.5 }}
              transition={{ duration: 0.5 }}
            >
              <div className="text-6xl font-bold text-yellow-400 drop-shadow-lg">
                COMBO x{combo}!
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Game Over Overlay */}
        <AnimatePresence>
          {isGameOver && (
            <motion.div
              className="absolute inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center rounded-3xl z-30"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className="text-center text-white">
                <h2 className="text-4xl font-bold mb-4">
                  {playerWon ? '🎉 YOU WIN! 🎉' : '💀 GAME OVER 💀'}
                </h2>
                <p className="text-xl mb-6">
                  {playerWon 
                    ? 'You knocked out the bot!' 
                    : botWon 
                    ? 'The bot knocked you out!' 
                    : 'Time ran out!'
                  }
                </p>
                <button
                  onClick={resetGame}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
                >
                  Play Again
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Typing Area */}
        <div className="mt-8 relative z-10">
          <TypingBox />
        </div>
      </div>

      {/* Instructions */}
      <div className="mt-8 text-center text-gray-300 text-sm">
        <p>Type each word correctly to punch your opponent in the face! The bot will fight back!</p>
        <p>Build combos for more damage. Speed and accuracy matter!</p>
      </div>
    </div>
  )
}

export default GameArena 