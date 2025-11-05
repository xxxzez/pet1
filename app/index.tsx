import * as Haptics from 'expo-haptics';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Dimensions, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const { width, height } = Dimensions.get('window'); // <-- получаем width и height правильно
const symbols = ['🍒', '🍋', '🍊', '🍇', '⭐', '7️⃣'];

export default function Index() {
  const gridSize = 5;
  const [grid, setGrid] = useState(Array(gridSize).fill(0).map(() => Array(gridSize).fill(0)));
  const [spinning, setSpinning] = useState(false);
  const [message, setMessage] = useState('');
  const animBg = useRef(new Animated.Value(0)).current;
  const confettiAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(animBg, { toValue: 1, duration: 5000, useNativeDriver: false }),
        Animated.timing(animBg, { toValue: 0, duration: 5000, useNativeDriver: false }),
      ])
    ).start();
  }, []);

  const triggerConfetti = () => {
    confettiAnim.setValue(0);
    Animated.timing(confettiAnim, { toValue: 1, duration: 2000, useNativeDriver: false }).start();
  };

  const spinCell = (row: number, col: number) => {
    return new Promise<void>((resolve) => {
      let count = 0;
      const interval = setInterval(() => {
        setGrid(prev => {
          const newGrid = prev.map(r => [...r]);
          newGrid[row][col] = Math.floor(Math.random() * symbols.length);
          return newGrid;
        });
        count++;
        if(count > 10 + Math.random() * 10){
          clearInterval(interval);
          resolve();
        }
      }, 100);
    });
  };

  const spinAll = async () => {
    if(spinning) return;
    setSpinning(true);
    setMessage('');
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    const promises: Promise<void>[] = [];
    for(let r=0;r<gridSize;r++){
      for(let c=0;c<gridSize;c++){
        promises.push(spinCell(r,c));
      }
    }
    await Promise.all(promises);

    // Проверка линий выплат: строки, колонки, диагонали
    let win = false;
    for(let r=0;r<gridSize;r++){
      for(let c=0;c<=gridSize-3;c++){
        if(grid[r][c]===grid[r][c+1] && grid[r][c]===grid[r][c+2]) win=true;
      }
    }
    for(let c=0;c<gridSize;c++){
      for(let r=0;r<=gridSize-3;r++){
        if(grid[r][c]===grid[r+1][c] && grid[r][c]===grid[r+2][c]) win=true;
      }
    }
    for(let r=0;r<=gridSize-3;r++){
      for(let c=0;c<=gridSize-3;c++){
        if(grid[r][c]===grid[r+1][c+1] && grid[r][c]===grid[r+2][c+2]) win=true;
        if(grid[r][c+2]===grid[r+1][c+1] && grid[r][c+2]===grid[r+2][c]) win=true;
      }
    }

    if(win){
      setMessage('🎉 JACKPOT! 🎉');
      triggerConfetti();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } else {
      setMessage('Try again!');
    }

    setSpinning(false);
  };

  const resetGrid = () => {
    setGrid(Array(gridSize).fill(0).map(() => Array(gridSize).fill(0)));
    setMessage('');
  };

  const randomizeGrid = () => {
    const newGrid = Array(gridSize).fill(0).map(() => Array(gridSize).fill(0).map(() => Math.floor(Math.random()*symbols.length)));
    setGrid(newGrid);
    setMessage('');
  };

  const bgColor = animBg.interpolate({
    inputRange: [0, 1],
    outputRange: ['#ff9a9e', '#fad0c4']
  });

  const confettiTranslate = confettiAnim.interpolate({
    inputRange: [0,1],
    outputRange: [-50, height] // <-- используем height из Dimensions
  });

  return (
    <Animated.View style={[styles.container, {backgroundColor: bgColor}]}>
      <Text style={styles.title}>Novopolotsk Slots 5x5 🎰</Text>

      <View style={styles.grid}>
        {grid.map((row,rIdx)=>(
          <View key={rIdx} style={styles.row}>
            {row.map((cell,cIdx)=>(
              <View key={cIdx} style={styles.cell}>
                <Text style={styles.symbol}>{symbols[cell]}</Text>
              </View>
            ))}
          </View>
        ))}
      </View>

      <View style={styles.buttonsRow}>
        <TouchableOpacity style={styles.button} onPress={spinAll}>
          <Text style={styles.buttonText}>{spinning ? 'Spinning...' : 'SPIN'}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.button} onPress={resetGrid}>
          <Text style={styles.buttonText}>RESET</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.button} onPress={randomizeGrid}>
          <Text style={styles.buttonText}>RANDOM</Text>
        </TouchableOpacity>
      </View>

      {message !== '' && <Text style={styles.message}>{message}</Text>}

      <View style={styles.rules}>
        <Text style={styles.rulesTitle}>Rules:</Text>
        <Text style={styles.rule}>• Match 3+ symbols in a row, column or diagonal to win.</Text>
        <Text style={styles.rule}>• SPIN: start spinning.</Text>
        <Text style={styles.rule}>• RESET: clears the board.</Text>
        <Text style={styles.rule}>• RANDOM: fills board randomly.</Text>
        <Text style={styles.rule}>• JACKPOT triggers confetti & haptic feedback!</Text>
      </View>

      <Animated.View style={[styles.confetti,{transform:[{translateY: confettiTranslate}]}]}>
        <Text style={styles.confettiText}>🎊🎉✨</Text>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container:{flex:1,alignItems:'center',paddingTop:50},
  title:{fontSize:28,fontWeight:'bold',color:'#fff',marginBottom:20},
  grid:{},
  row:{flexDirection:'row'},
  cell:{width:60,height:60,margin:5,backgroundColor:'rgba(255,255,255,0.3)',borderRadius:10,alignItems:'center',justifyContent:'center'},
  symbol:{fontSize:30},
  buttonsRow:{flexDirection:'row',marginTop:20,justifyContent:'space-between',width:width-40},
  button:{backgroundColor:'#4d79ff',paddingHorizontal:15,paddingVertical:10,borderRadius:20,marginHorizontal:5},
  buttonText:{color:'#fff',fontWeight:'bold'},
  message:{marginTop:20,fontSize:20,color:'#fff',fontWeight:'bold'},
  rules:{marginTop:30,backgroundColor:'rgba(0,0,0,0.3)',padding:15,borderRadius:15,width:width-40},
  rulesTitle:{fontSize:18,fontWeight:'bold',color:'#fff',marginBottom:10},
  rule:{color:'#fff',fontSize:16,marginBottom:5},
  confetti:{position:'absolute',top:0,left:width/2 - 40},
  confettiText:{fontSize:40}
});
