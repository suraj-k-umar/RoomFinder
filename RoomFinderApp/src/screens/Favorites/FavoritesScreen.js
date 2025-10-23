import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    FlatList,
    TouchableOpacity,
    StyleSheet,
    Image,
    ActivityIndicator,
    RefreshControl,
    Alert,
} from 'react-native';
import { favoriteAPI } from '../../services/api';
import { COLORS } from '../../utils/constants';

const FavoritesScreen = ({ navigation }) => {
    const [favorites, setFavorites] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        fetchFavorites();
    }, []);

    const fetchFavorites = async () => {
        try {
            const response = await favoriteAPI.getFavorites();
            setFavorites(response.data.data);
        } catch (error) {
            Alert.alert('Error', 'Failed to load favorites');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        fetchFavorites();
    };

    const removeFavorite = async roomId => {
        try {
            await favoriteAPI.removeFavorite(roomId);
            setFavorites(favorites.filter(item => item.room_id !== roomId));
            Alert.alert('Success', 'Removed from favorites');
        } catch (error) {
            Alert.alert('Error', 'Failed to remove from favorites');
        }
    };

    const renderFavoriteCard = ({ item }) => (
        <View style={styles.card}>
            <TouchableOpacity
                onPress={() =>
                    navigation.navigate('RoomDetail', { roomId: item.room_id })
                }>
                <Image
                    source={{
                        uri: item.primary_image
                            ? `http://192.168.1.100:5000${item.primary_image}`
                            : 'https://via.placeholder.com/400x200',
                    }}
                    style={styles.image}
                />
                <View style={styles.cardContent}>
                    <Text style={styles.title} numberOfLines={2}>
                        {item.title}
                    </Text>
                    <Text style={styles.location} numberOfLines={1}>
                        📍 {item.city}
                    </Text>
                    <View style={styles.details}>
                        <Text style={styles.badge}>{item.room_type}</Text>
                        <Text style={styles.badge}>{item.furnishing_status}</Text>
                    </View>
                    <View style={styles.footer}>
                        <Text style={styles.price}>₹{item.rent_price}/month</Text>
                        <TouchableOpacity
                            style={styles.removeButton}
                            onPress={() => removeFavorite(item.room_id)}>
                            <Text style={styles.removeButtonText}>Remove</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </TouchableOpacity>
        </View>
    );

    if (loading) {
        return (
            <View style={styles.centerContainer}>
                <ActivityIndicator size="large" color={COLORS.primary} />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <FlatList
                data={favorites}
                renderItem={renderFavoriteCard}
                keyExtractor={item => item.room_id.toString()}
                contentContainerStyle={styles.listContent}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                }
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyIcon}>❤️</Text>
                        <Text style={styles.emptyText}>No favorites yet</Text>
                        <Text style={styles.emptySubText}>
                            Start adding rooms to your favorites
                        </Text>
                    </View>
                }
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    listContent: {
        padding: 16,
    },
    card: {
        backgroundColor: COLORS.white,
        borderRadius: 12,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 3,
        overflow: 'hidden',
    },
    image: {
        width: '100%',
        height: 200,
        backgroundColor: COLORS.border,
    },
    cardContent: {
        padding: 16,
    },
    title: {
        fontSize: 18,
        fontWeight: 'bold',
        color: COLORS.text,
        marginBottom: 8,
    },
    location: {
        fontSize: 14,
        color: COLORS.textLight,
        marginBottom: 12,
    },
    details: {
        flexDirection: 'row',
        gap: 8,
        marginBottom: 12,
    },
    badge: {
        backgroundColor: COLORS.background,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 6,
        fontSize: 12,
        color: COLORS.text,
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    price: {
        fontSize: 20,
        fontWeight: 'bold',
        color: COLORS.primary,
    },
    removeButton: {
        backgroundColor: COLORS.error,
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 6,
    },
    removeButtonText: {
        color: COLORS.white,
        fontSize: 14,
        fontWeight: 'bold',
    },
    emptyContainer: {
        alignItems: 'center',
        padding: 40,
        marginTop: 60,
    },
    emptyIcon: {
        fontSize: 64,
        marginBottom: 16,
    },
    emptyText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: COLORS.text,
        marginBottom: 8,
    },
    emptySubText: {
        fontSize: 14,
        color: COLORS.textLight,
    },
});

export default FavoritesScreen;