import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    FlatList,
    TouchableOpacity,
    StyleSheet,
    Image,
    ActivityIndicator,
    Alert,
    RefreshControl,
} from 'react-native';
import { roomAPI } from '../../services/api';
import { COLORS } from '../../utils/constants';

const MyRoomsScreen = ({ navigation }) => {
    const [rooms, setRooms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        fetchMyRooms();
    }, []);

    const fetchMyRooms = async () => {
        try {
            const response = await roomAPI.getMyRooms();
            setRooms(response.data.data);
        } catch (error) {
            Alert.alert('Error', 'Failed to load your rooms');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        fetchMyRooms();
    };

    const handleDelete = roomId => {
        Alert.alert(
            'Delete Room',
            'Are you sure you want to delete this room?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await roomAPI.deleteRoom(roomId);
                            setRooms(rooms.filter(room => room.room_id !== roomId));
                            Alert.alert('Success', 'Room deleted successfully');
                        } catch (error) {
                            Alert.alert('Error', 'Failed to delete room');
                        }
                    },
                },
            ],
        );
    };

    const toggleAvailability = async (roomId, currentStatus) => {
        try {
            await roomAPI.updateRoom(roomId, { is_available: !currentStatus });
            fetchMyRooms();
            Alert.alert('Success', 'Room status updated');
        } catch (error) {
            Alert.alert('Error', 'Failed to update room status');
        }
    };

    const renderRoomCard = ({ item }) => (
        <View style={styles.card}>
            <TouchableOpacity
                onPress={() => navigation.navigate('RoomDetail', { roomId: item.room_id })}>
                <Image
                    source={{
                        uri: item.primary_image
                            ? `http://192.168.1.100:5000${item.primary_image}`
                            : 'https://via.placeholder.com/400x200',
                    }}
                    style={styles.image}
                />
            </TouchableOpacity>

            <View style={styles.cardContent}>
                <View style={styles.statusRow}>
                    <View
                        style={[
                            styles.statusBadge,
                            item.is_available ? styles.statusAvailable : styles.statusUnavailable,
                        ]}>
                        <Text style={styles.statusText}>
                            {item.is_available ? 'Available' : 'Unavailable'}
                        </Text>
                    </View>
                    <Text style={styles.views}>👁 {item.views_count} views</Text>
                </View>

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

                <Text style={styles.price}>₹{item.rent_price}/month</Text>

                <View style={styles.actions}>
                    <TouchableOpacity
                        style={styles.actionButton}
                        onPress={() => toggleAvailability(item.room_id, item.is_available)}>
                        <Text style={styles.actionButtonText}>
                            {item.is_available ? 'Mark Unavailable' : 'Mark Available'}
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.actionButton, styles.deleteButton]}
                        onPress={() => handleDelete(item.room_id)}>
                        <Text style={[styles.actionButtonText, styles.deleteButtonText]}>
                            Delete
                        </Text>
                    </TouchableOpacity>
                </View>
            </View>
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
                data={rooms}
                renderItem={renderRoomCard}
                keyExtractor={item => item.room_id.toString()}
                contentContainerStyle={styles.listContent}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                }
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyIcon}>🏠</Text>
                        <Text style={styles.emptyText}>No rooms posted yet</Text>
                        <Text style={styles.emptySubText}>
                            Start by posting your first room
                        </Text>
                        <TouchableOpacity
                            style={styles.postButton}
                            onPress={() => navigation.navigate('AddRoom')}>
                            <Text style={styles.postButtonText}>Post Room</Text>
                        </TouchableOpacity>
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
    statusRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    statusBadge: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 12,
    },
    statusAvailable: {
        backgroundColor: '#dcfce7',
    },
    statusUnavailable: {
        backgroundColor: '#fee2e2',
    },
    statusText: {
        fontSize: 12,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    views: {
        fontSize: 14,
        color: COLORS.textLight,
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
    price: {
        fontSize: 20,
        fontWeight: 'bold',
        color: COLORS.primary,
        marginBottom: 16,
    },
    actions: {
        flexDirection: 'row',
        gap: 8,
    },
    actionButton: {
        flex: 1,
        backgroundColor: COLORS.primary,
        padding: 12,
        borderRadius: 8,
        alignItems: 'center',
    },
    deleteButton: {
        backgroundColor: COLORS.white,
        borderWidth: 1,
        borderColor: COLORS.error,
    },
    actionButtonText: {
        color: COLORS.white,
        fontSize: 14,
        fontWeight: 'bold',
    },
    deleteButtonText: {
        color: COLORS.error,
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
        marginBottom: 20,
    },
    postButton: {
        backgroundColor: COLORS.primary,
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 8,
    },
    postButtonText: {
        color: COLORS.white,
        fontSize: 16,
        fontWeight: 'bold',
    },
});

export default MyRoomsScreen;