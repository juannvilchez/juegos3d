import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import SplashScreen from './screens/SplashScreen';
import WelcomeScreen from './screens/WelcomeScreen';
import GamesScreen from './screens/GamesScreen';
import TangramScreen from './screens/TangramScreen';
import NinePuzzleScreen from './screens/NinePuzzleScreen';
import TetrisScreen from './screens/TetrisScreen';
import TorresScreen from './screens/TorresScreen';
import ConfigurationScreen from './screens/ConfigurationScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Splash"
        screenOptions={{ headerShown: false }}
      >
        <Stack.Screen name="Splash" component={SplashScreen} />
        <Stack.Screen name="Welcome" component={WelcomeScreen} />
        <Stack.Screen name="Configuration" component={ConfigurationScreen} />
        <Stack.Screen name="Games" component={GamesScreen} />
        <Stack.Screen name="Tangram" component={TangramScreen} />
        <Stack.Screen name="NinePuzzle" component={NinePuzzleScreen} />
        <Stack.Screen name="Tetris" component={TetrisScreen} />
        <Stack.Screen name="Torres" component={TorresScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
