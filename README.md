# 🥊 Keyboard Knockout

A React + TypeScript typing game where your typing speed and accuracy determine how hard you punch your opponent in a boxing match!

## 🎮 How to Play

1. **Start the game** by clicking in the typing box
2. **Type each word correctly** to punch the bot opponent
3. **Build combos** by typing consecutive words correctly for more damage
4. **Avoid mistakes** - wrong words hurt you and break your combo
5. **Win** by reducing the bot's health to 0% before time runs out

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation
```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

The game will be available at `http://localhost:5173`

## 🏗️ Project Structure

```
src/
├── components/
│   ├── GameArena.tsx      # Main game UI with boxing ring
│   └── TypingBox.tsx      # Typing input and word display
├── store/
│   └── gameStore.ts       # Zustand state management
├── App.tsx                # Main app component
├── main.tsx              # React entry point
└── index.css             # Global styles with Tailwind
```

## 🎯 Game Features

### ✅ Implemented
- **Real-time WPM calculation** - Words per minute tracking
- **Accuracy system** - Percentage of correctly typed words
- **Combo mechanics** - Consecutive correct words increase damage
- **Health system** - Both player and bot have health bars
- **Timer system** - 60-second countdown rounds
- **Animations** - Punch effects, combo flashes, health bar animations
- **Game states** - Win/lose conditions with reset functionality

### 🚧 Next Steps for Enhancement

#### 1. **Improve TypingBox Logic**
- [ ] Add sound effects for punches and hits
- [ ] Implement auto-advance to next prompt
- [ ] Add difficulty levels
- [ ] Better error handling for edge cases

#### 2. **Add Bot AI**
- [ ] Create different difficulty levels
- [ ] Implement bot attacks based on player performance
- [ ] Add unique typing patterns for each bot
- [ ] Realistic competition mechanics

#### 3. **Enhanced Animations**
- [ ] Screen shake on heavy hits
- [ ] Particle effects for combos
- [ ] Health bar color changes based on damage
- [ ] More punch impact effects

#### 4. **Game Modes**
- [ ] Speed mode - Focus on WPM
- [ ] Accuracy mode - Focus on precision
- [ ] Survival mode - Infinite rounds
- [ ] Tournament mode - Multiple opponents

#### 5. **Statistics & Leaderboard**
- [ ] Personal best scores
- [ ] Average WPM and accuracy tracking
- [ ] Total games played
- [ ] Achievement system

## 🛠️ Tech Stack

- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Styling
- **Zustand** - State management
- **Framer Motion** - Animations

## 🎨 Customization

### Adding New Prompts
Edit `src/store/gameStore.ts` and add new prompts to the `SAMPLE_PROMPTS` array:

```typescript
const SAMPLE_PROMPTS = [
  "Your new prompt here",
  "Another typing challenge",
  // ... more prompts
]
```

### Modifying Game Balance
Adjust damage calculations in the store:

```typescript
// In punch() function
const damage = Math.max(5, Math.floor(combo * 0.5) + 5)

// In takeHit() function  
const damage = Math.max(3, Math.floor(combo * 0.3) + 3)
```

### Styling Changes
The game uses Tailwind CSS with custom animations defined in `tailwind.config.js`.

## 🐛 Troubleshooting

### Common Issues

1. **"vite is not recognized"**
   - Run `npm install` to install dependencies
   - Make sure you're in the project directory

2. **TypeScript errors**
   - Run `npm install` to ensure all type definitions are installed
   - Check that `tsconfig.json` is properly configured

3. **Styling issues**
   - Ensure Tailwind CSS is properly configured
   - Check that `postcss.config.js` exists

## 🤝 Contributing

Feel free to enhance the game by:
- Adding new features
- Improving animations
- Creating new game modes
- Optimizing performance
- Adding sound effects

## 📝 License

This project is open source and available under the MIT License. 