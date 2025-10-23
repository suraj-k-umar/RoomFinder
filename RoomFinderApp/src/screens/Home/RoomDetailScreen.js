import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    ScrollView,
    Image,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    Alert,
    Linking,
} from 'react-native';
import { roomAPI, favoriteAPI } from '../../services/api';
import { COLORS } from '../../utils/constants';

const RoomDetailScreen = ({ route, navigation }) => {
    const { roomId } = route.params;
    const [room, setRoom] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isFavorite, setIsFavorite] = useState(false);

    useEffect(() => {
        fetchRoomDetails();
        checkFavorite();
    }, []);

    const fetchRoomDetails = async () => {
        try {
            const response = await roomAPI.getRoomById(roomId);
            setRoom(response.data.data);
        } catch (error) {
            Alert.alert('Error', 'Failed to load room details');
            navigation.goBack();
        } finally {
            setLoading(false);
        }
    };

    const checkFavorite = async () => {
        try {
            const response = await favoriteAPI.checkFavorite(roomId);
            setIsFavorite(response.data.isFavorited);
        } catch (error) {
            console.error('Error checking favorite:', error);
        }
    };

    const toggleFavorite = async () => {
        try {
            if (isFavorite) {
                await favoriteAPI.removeFavorite(roomId);
                setIsFavorite(false);
                Alert.alert('Success', 'Removed from favorites');
            } else {
                await favoriteAPI.addFavorite(roomId);
                setIsFavorite(true);
                Alert.alert('Success', 'Added to favorites');
            }
        } catch (error) {
            Alert.alert('Error', error.response?.data?.message || 'Something went wrong');
        }
    };

    const handleCall = () => {
        if (room?.owner_phone) {
            Linking.openURL(`tel:${room.owner_phone}`);
        }
    };

    const handleChat = () => {
        navigation.navigate('Chat', {
            otherUserId: room.owner_id,
            otherUserName: room.owner_name,
        });
    };

    if (loading) {
        return (
            <View style={styles.centerContainer}>
                <ActivityIndicator size="large" color={COLORS.primary} />
            </View>
        );
    }

    if (!room) {
        return (
            <View style={styles.centerContainer}>
                <Text>Room not found</Text>
            </View>
        );
    }

    const amenities = room.amenities ? JSON.parse(room.amenities) : [];
    const preferences = room.preferences ? JSON.parse(room.preferences) : [];

    return (
        <View style={styles.container}>
            <ScrollView>
                {/* Images */}
                <ScrollView horizontal pagingEnabled style={styles.imageSlider}>
                    {room.images && room.images.length > 0 ? (
                        room.images.map(img => (
                            <Image
                                key={img.image_id}
                                source={{ uri: `http://192.168.1.100:5000${img.image_url}` }}
                                style={styles.image}
                            />
                        ))
                    ) : (
                        <Image
                            source={{ uri: 'https://via.placeholder.com/400x300' }}
                            style={styles.image}
                        />
                    )}
                </ScrollView>

                {/* Content */}
                <View style={styles.content}>
                    {/* Title & Price */}
                    <View style={styles.header}>
                        <View style={styles.titleContainer}>
                            <Text style={styles.title}>{room.title}</Text>
                            <Text style={styles.location}>📍 {room.address}, {room.city}</Text>
                        </View>
                        <TouchableOpacity
                            style={styles.favoriteButton}
                            onPress={toggleFavorite}>
                            <Text style={styles.favoriteIcon}>{isFavorite ? '❤️' : '🤍'}</Text>
                        </TouchableOpacity>
                    </View>

                    <View style={styles.priceContainer}>
                        <Text style={styles.price}>₹{room.rent_price}/month</Text>
                        {room.security_deposit && (
                            <Text style={styles.deposit}>
                                Deposit: ₹{room.security_deposit}
                            </Text>
                        )}
                    </View>

                    {/* Details */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Details</Text>
                        <View style={styles.detailsGrid}>
                            <View style={styles.detailItem}>
                                <Text style={styles.detailLabel}>Type</Text>
                                <Text style={styles.detailValue}>{room.room_type}</Text>
                            </View>
                            <View style={styles.detailItem}>
                                <Text style={styles.detailLabel}>Furnishing</Text>
                                <Text style={styles.detailValue}>{room.furnishing_status}</Text>
                            </View>
                            {room.carpet_area && (
                                <View style={styles.detailItem}>
                                    <Text style={styles.detailLabel}>Area</Text>
                                    <Text style={styles.detailValue}>{room.carpet_area} sq.ft</Text>
                                </View>
                            )}
                            {room.available_from && (
                                <View style={styles.detailItem}>
                                    <Text style={styles.detailLabel}>Available From</Text>
                                    <Text style={styles.detailValue}>
                                        {new Date(room.available_from).toLocaleDateString()}
                                    </Text>
                                </View>
                            )}
                        </View>
                    </View>

                    {/* Description */}
                    {room.description && (
                        <View style={styles.section}>
                            <Text style={styles.sectionTitle}>Description</Text>
                            <Text style={styles.description}>{room.description}</Text>
                        </View>
                    )}

                    {/* Amenities */}
                    {amenities.length > 0 && (
                        <View style={styles.section}>
                            <Text style={styles.sectionTitle}>Amenities</Text>
                            <View style={styles.tagContainer}>
                                {amenities.map((amenity, index) => (
                                    <View key={index} style={styles.tag}>
                                        <Text style={styles.tagText}>{amenity}</Text>
                                    </View>
                                ))}
                            </View>
                        </View>
                    )}

                    {/* Preferences */}
                    {preferences.length > 0 && (
                        <View style={styles.section}>
                            <Text style={styles.sectionTitle}>Preferred Tenants</Text>
                            <View style={styles.tagContainer}>
                                {preferences.map((pref, index) => (
                                    <View key={index} style={[styles.tag, styles.prefTag]}>
                                        <Text style={styles.tagText}>{pref}</Text>
                                    </View>
                                ))}
                            </View>
                        </View>
                    )}

                    {/* Owner Info */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Owner Information</Text>
                        <View style={styles.ownerCard}>
                            <Text style={styles.ownerName}>👤 {room.owner_name}</Text>
                            {room.owner_phone && (
                                <Text style={styles.ownerPhone}>📞 {room.owner_phone}</Text>
                            )}
                        </View>
                    </View>
                </View>
            </ScrollView>

            {/* Contact Buttons */}
            <View style={styles.actionBar}>
                <TouchableOpacity style={styles.callButton} onPress={handleCall}>
                    <Text style={styles.actionButtonText}>📞 Call</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.chatButton} onPress={handleChat}>
                    <Text style={styles.actionButtonText}>💬 Chat</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.white,
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    imageSlider: {
        height: 300,
    },
    image: {
        width: 400,
        height: 300,
        backgroundColor: COLORS.border,
    },
    content: {
        padding: 16,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 12,
    },
    titleContainer: {
        flex: 1,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: COLORS.text,
        marginBottom: 8,
    },
    location: {
        fontSize: 14,
        color: COLORS.textLight,
    },
    favoriteButton: {
        padding: 8,
    },
    favoriteIcon: {
        fontSize: 28,
    },
    priceContainer: {
        marginBottom: 20,
    },
    price: {
        fontSize: 28,
        fontWeight: 'bold',
        color: COLORS.primary,
        marginBottom: 4,
    },
    deposit: {
        fontSize: 14,
        color: COLORS.textLight,
    },
    section: {
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: COLORS.text,
        marginBottom: 12,
    },
    detailsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
    },
    detailItem: {
        backgroundColor: COLORS.background,
        padding: 12,
        borderRadius: 8,
        minWidth: '45%',
    },
    detailLabel: {
        fontSize: 12,
        color: COLORS.textLight,
        marginBottom: 4,
    },
    detailValue: {
        fontSize: 16,
        fontWeight: '600',
        color: COLORS.text,
    },
    description: {
        fontSize: 14,
        color: COLORS.text,
        lineHeight: 22,
    },
    tagContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    tag: {
        backgroundColor: COLORS.background,
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 6,
    },
    prefTag: {
        backgroundColor: '#e0f2fe',
    },
    tagText: {
        fontSize: 14,
        color: COLORS.text,
    },
    ownerCard: {
        backgroundColor: COLORS.background,
        padding: 16,
        borderRadius: 8,
    },
    ownerName: {
        fontSize: 16,
        fontWeight: '600',
        color: COLORS.text,
        marginBottom: 8,
    },
    ownerPhone: {
        fontSize: 14,
        color: COLORS.textLight,
    },
    actionBar: {
        flexDirection: 'row',
        padding: 16,
        gap: 12,
        borderTopWidth: 1,
        borderTopColor: COLORS.border,
        backgroundColor: COLORS.white,
    },
    callButton: {
        flex: 1,
        backgroundColor: COLORS.secondary,
        padding: 16,
        borderRadius: 8,
        alignItems: 'center',
    },
    chatButton: {
        flex: 1,
        backgroundColor: COLORS.primary,
        padding: 16,
        borderRadius: 8,
        alignItems: 'center',
    },
    actionButtonText: {
        color: COLORS.white,
        fontSize: 16,
        fontWeight: 'bold',
    },
});

export default RoomDetailScreen;