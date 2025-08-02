import React, { useState, useEffect, useRef } from 'react'
import { useGameStore } from '../store/gameStore'

const TypingBox: React.FC = () => {
  const {
    currentPrompt,
    currentWordIndex,
    isGameActive,
    wpm,
    accuracy,
    combo,
    punch,
    takeHit,
    startGame,
    updateTypingStats,
    advanceWord
  } = useGameStore()

  const [inputValue, setInputValue] = useState('')
  const [showPunchEffect, setShowPunchEffect] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const words = currentPrompt.split(' ')
  const currentWord = words[currentWordIndex] || ''

  // Calculate WPM and accuracy
  useEffect(() => {
    if (!isGameActive || inputValue.length === 0) return

    const timeElapsed = Date.now() - (useGameStore.getState().startTime || Date.now())
    const minutesElapsed = timeElapsed / 60000
    const wordsTyped = inputValue.split(' ').length
    const currentWpm = Math.round(wordsTyped / minutesElapsed)

    // Calculate accuracy based on correct characters
    const correctChars = inputValue.split('').filter((char, index) => 
      currentPrompt[index] === char
    ).length
    const currentAccuracy = Math.round((correctChars / inputValue.length) * 100)

    updateTypingStats(currentWpm, currentAccuracy)
  }, [inputValue, isGameActive, currentPrompt, updateTypingStats])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    
    if (!isGameActive) {
      startGame()
    }

    setInputValue(value)

    // Check if current word is completed
    if (value.endsWith(' ') && value.trim()) {
      const typedWord = value.trim().split(' ').pop() || ''
      
      if (typedWord === currentWord) {
        // Correct word - punch!
        punch()
        setShowPunchEffect(true)
        setTimeout(() => setShowPunchEffect(false), 300)
      } else {
        // Wrong word - take hit
        takeHit()
      }
      
      // Move to next word
      advanceWord()
      setInputValue('')
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isGameActive) {
      startGame()
    }
  }

  const handleFocus = () => {
    if (!isGameActive) {
      startGame()
    }
    // Initialize audio on first interaction
    if (typeof window !== 'undefined') {
      try {
        let context = (window as any).audioContext
        if (!context) {
          context = new (window.AudioContext || (window as any).webkitAudioContext)()
          ;(window as any).audioContext = context
          ;(window as any).audioInitialized = true
          console.log('Audio context created')
        }
        
        // Resume audio context if suspended
        if (context.state === 'suspended') {
          context.resume().then(() => {
            console.log('Audio context resumed successfully')
          }).catch((error: any) => {
            console.log('Failed to resume audio context:', error)
          })
        }
        
        console.log('Audio context state:', context.state)
      } catch (error) {
        console.log('Failed to initialize audio on focus:', error)
      }
    }
  }

  const handleClick = () => {
    if (!isGameActive) {
      startGame()
    }
    // Initialize audio on first interaction
    if (typeof window !== 'undefined') {
      try {
        let context = (window as any).audioContext
        if (!context) {
          context = new (window.AudioContext || (window as any).webkitAudioContext)()
          ;(window as any).audioContext = context
          ;(window as any).audioInitialized = true
          console.log('Audio context created')
        }
        
        // Resume audio context if suspended
        if (context.state === 'suspended') {
          context.resume().then(() => {
            console.log('Audio context resumed successfully')
          }).catch((error: any) => {
            console.log('Failed to resume audio context:', error)
          })
        }
        
        console.log('Audio context state:', context.state)
      } catch (error) {
        console.log('Failed to initialize audio on click:', error)
      }
    }
  }

  const renderWord = (word: string, index: number) => {
    const isCurrentWord = index === currentWordIndex
    const isTyped = index < currentWordIndex
    
    if (isTyped) {
      return (
        <span key={index} className="text-green-400 mr-2">
          {word}
        </span>
      )
    }
    
    if (isCurrentWord) {
      const typedPart = inputValue.trim()
      const remainingPart = word.slice(typedPart.length)
      
      return (
        <span key={index} className="mr-2">
          <span className="text-green-400">{typedPart}</span>
          <span className="text-white">{remainingPart}</span>
        </span>
      )
    }
    
    return (
      <span key={index} className="text-gray-400 mr-2">
        {word}
      </span>
    )
  }

  return (
    <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 border-2 border-white/20">
      {/* Prompt Display */}
      <div className="mb-4">
        <h3 className="text-white text-lg font-semibold mb-2">🥊 Type to Fight:</h3>
        <div className="bg-gray-900/50 rounded-lg p-4 min-h-[80px] flex flex-wrap items-center">
          <div className="text-lg leading-relaxed break-words">
            {words.map(renderWord)}
          </div>
        </div>
      </div>

      {/* Input Field */}
      <div className="mb-4">
        <input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={handleFocus}
          onClick={handleClick}
          placeholder="Start typing to begin the fight..."
          className="w-full px-4 py-3 bg-gray-800 text-white text-lg rounded-lg border-2 border-gray-600 focus:border-blue-500 focus:outline-none transition-colors"
        />
      </div>

      {/* Stats Display */}
      <div className="grid grid-cols-3 gap-4 text-center">
        <div className="bg-gray-800/50 rounded-lg p-3">
          <div className="text-gray-300 text-sm">WPM</div>
          <div className="text-white text-xl font-bold">{wpm}</div>
        </div>
        <div className="bg-gray-800/50 rounded-lg p-3">
          <div className="text-gray-300 text-sm">Accuracy</div>
          <div className="text-white text-xl font-bold">{accuracy}%</div>
        </div>
        <div className="bg-gray-800/50 rounded-lg p-3">
          <div className="text-gray-300 text-sm">Combo</div>
          <div className="text-yellow-400 text-xl font-bold">{combo}</div>
        </div>
      </div>

      {/* Punch Effect */}
      {showPunchEffect && (
        <div className="absolute inset-0 bg-yellow-400/20 rounded-lg animate-pulse pointer-events-none"></div>
      )}
    </div>
  )
}

export default TypingBox 