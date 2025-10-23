import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { storage } from '../utils/storage';
import { COLORS } from '../utils/constants';

// Auth Screens
import LoginScreen from '../screens/Auth/LoginScreen';
import RegisterScreen from '../screens/Auth/RegisterScreen';

// Main Screens
import HomeScreen from '../screens/Home/HomeScreen';
import RoomDetailScreen from '../screens/Home/RoomDetailScreen';
import SearchScreen from '../screens/Search/SearchScreen';
import FavoritesScreen from '../screens/Favorites/FavoritesScreen';
import AddRoomScreen from '../screens/AddRoom/AddRoomScreen';
import ProfileScreen from '../screens/Profile/ProfileScreen';
import MyRoomsScreen from '../screens/Profile/MyRoomsScreen';
import MessagesListScreen from '../screens/Messages/MessagesListScreen';
import ChatScreen from '../screens/Messages/ChatScreen';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

// Tab Navigator
const TabNavigator = () => {
    return (
        <Tab.Navigator
            screenOptions={{
                tabBarActiveTintColor: COLORS.primary,
                tabBarInactiveTintColor: COLORS.textLight,
                tabBarStyle: {
                    paddingBottom: 5,
                    height: 60,
                },
                headerShown: true,
            }}>
            <Tab.Screen
                name="Home"
                component={HomeScreen}
                options={{
                    tabBarIcon: ({ color }) => <Text style={{ fontSize: 24 }}>🏠</Text>,
                    headerTitle: 'Room Finder',
                }}
            />
            <Tab.Screen
                name="Search"
                component={SearchScreen}
                options={{
                    tabBarIcon: ({ color }) => <Text style={{ fontSize: 24 }}>🔍</Text>,
                }}
            />
            <Tab.Screen
                name="AddRoom"
                component={AddRoomScreen}
                options={{
                    tabBarIcon: ({ color }) => <Text style={{ fontSize: 24 }}>➕</Text>,
                    tabBarLabel: 'Post',
                    headerTitle: 'Post Room',
                }}
            />
            <Tab.Screen
                name="Favorites"
                component={FavoritesScreen}
                options={{
                    tabBarIcon: ({ color }) => <Text style={{ fontSize: 24 }}>❤️</Text>,
                }}
            />
            <Tab.Screen
                name="Profile"
                component={ProfileScreen}
                options={{
                    tabBarIcon: ({ color }) => <Text style={{ fontSize: 24 }}>👤</Text>,
                }}
            />
        </Tab.Navigator>
    );
};

// Auth Navigator
const AuthNavigator = () => {
    return (
        <Stack.Navigator
            screenOptions={{
                headerShown: false,
            }}>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
        </Stack.Navigator>
    );
};

// Main Navigator
const AppNavigator = () => {
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        checkLoginStatus();
    }, []);

    const checkLoginStatus = async () => {
        try {
            const token = await storage.getToken();
            setIsLoggedIn(!!token);
        } catch (error) {
            console.error('Error checking login status:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return null; // Or show splash screen
    }

    return (
        <NavigationContainer>
            <Stack.Navigator>
                {isLoggedIn ? (
                    <>
                        <Stack.Screen
                            name="MainTabs"
                            component={TabNavigator}
                            options={{ headerShown: false }}
                        />
                        <Stack.Screen
                            name="RoomDetail"
                            component={RoomDetailScreen}
                            options={{ title: 'Room Details' }}
                        />
                        <Stack.Screen
                            name="MyRooms"
                            component={MyRoomsScreen}
                            options={{ title: 'My Rooms' }}
                        />
                        <Stack.Screen
                            name="Messages"
                            component={MessagesListScreen}
                            options={{ title: 'Messages' }}
                        />
                        <Stack.Screen
                            name="Chat"
                            component={ChatScreen}
                            options={({ route }) => ({
                                title: route.params?.otherUserName || 'Chat',
                            })}
                        />
                    </>
                ) : (
                    <>
                        <Stack.Screen
                            name="Auth"
                            component={AuthNavigator}
                            options={{ headerShown: false }}
                        />
                    </>
                )}
            </Stack.Navigator>
        </NavigationContainer>
    );
};

export default AppNavigator;