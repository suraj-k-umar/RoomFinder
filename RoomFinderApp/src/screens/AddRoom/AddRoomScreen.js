import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    ScrollView,
    StyleSheet,
    Alert,
    ActivityIndicator,
    Image,
} from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import { roomAPI } from '../../services/api';
import {
    COLORS,
    ROOM_TYPES,
    FURNISHING_STATUS,
    AMENITIES,
    PREFERENCES,
} from '../../utils/constants';

const AddRoomScreen = ({ navigation }) => {
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        address: '',
        city: '',
        state: '',
        pincode: '',
        rent_price: '',
        security_deposit: '',
        room_type: '1BHK',
        furnishing_status: 'Semi-Furnished',
        carpet_area: '',
        available_from: '',
        amenities: [],
        preferences: [],
    });
    const [images, setImages] = useState([]);
    const [loading, setLoading] = useState(false);

    const handleChange = (field, value) => {
        setFormData({ ...formData, [field]: value });
    };

    const toggleAmenity = amenity => {
        const updated = formData.amenities.includes(amenity)
            ? formData.amenities.filter(a => a !== amenity)
            : [...formData.amenities, amenity];
        setFormData({ ...formData, amenities: updated });
    };

    const togglePreference = pref => {
        const updated = formData.preferences.includes(pref)
            ? formData.preferences.filter(p => p !== pref)
            : [...formData.preferences, pref];
        setFormData({ ...formData, preferences: updated });
    };

    const pickImages = () => {
        launchImageLibrary(
            {
                mediaType: 'photo',
                selectionLimit: 10,
                quality: 0.8,
            },
            response => {
                if (response.assets) {
                    setImages(response.assets);
                }
            },
        );
    };

    const handleSubmit = async () => {
        // Validation
        if (
            !formData.title ||
            !formData.address ||
            !formData.city ||
            !formData.rent_price
        ) {
            Alert.alert('Error', 'Please fill all required fields');
            return;
        }

        if (images.length === 0) {
            Alert.alert('Error', 'Please add at least one image');
            return;
        }

        setLoading(true);
        try {
            const submitData = {
                ...formData,
                images,
            };

            await roomAPI.createRoom(submitData);
            Alert.alert('Success', 'Room posted successfully!', [
                { text: 'OK', onPress: () => navigation.goBack() },
            ]);
        } catch (error) {
            Alert.alert(
                'Error',
                error.response?.data?.message || 'Failed to post room',
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <ScrollView style={styles.container}>
            <View style={styles.content}>
                <Text style={styles.header}>Post Your Room</Text>

                {/* Basic Info */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Basic Information</Text>

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Title *</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="e.g., Spacious 2BHK in Downtown"
                            value={formData.title}
                            onChangeText={value => handleChange('title', value)}
                        />
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Description</Text>
                        <TextInput
                            style={[styles.input, styles.textArea]}
                            placeholder="Describe your property..."
                            value={formData.description}
                            onChangeText={value => handleChange('description', value)}
                            multiline
                            numberOfLines={4}
                        />
                    </View>
                </View>

                {/* Location */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Location</Text>

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Address *</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Full address"
                            value={formData.address}
                            onChangeText={value => handleChange('address', value)}
                        />
                    </View>

                    <View style={styles.row}>
                        <View style={[styles.inputGroup, styles.flex1]}>
                            <Text style={styles.label}>City *</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="City"
                                value={formData.city}
                                onChangeText={value => handleChange('city', value)}
                            />
                        </View>

                        <View style={[styles.inputGroup, styles.flex1]}>
                            <Text style={styles.label}>State</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="State"
                                value={formData.state}
                                onChangeText={value => handleChange('state', value)}
                            />
                        </View>
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Pincode</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Pincode"
                            value={formData.pincode}
                            onChangeText={value => handleChange('pincode', value)}
                            keyboardType="numeric"
                        />
                    </View>
                </View>

                {/* Pricing */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Pricing</Text>

                    <View style={styles.row}>
                        <View style={[styles.inputGroup, styles.flex1]}>
                            <Text style={styles.label}>Rent (₹/month) *</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="15000"
                                value={formData.rent_price}
                                onChangeText={value => handleChange('rent_price', value)}
                                keyboardType="numeric"
                            />
                        </View>

                        <View style={[styles.inputGroup, styles.flex1]}>
                            <Text style={styles.label}>Deposit (₹)</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="30000"
                                value={formData.security_deposit}
                                onChangeText={value => handleChange('security_deposit', value)}
                                keyboardType="numeric"
                            />
                        </View>
                    </View>
                </View>

                {/* Room Details */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Room Details</Text>

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Room Type *</Text>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                            <View style={styles.chipContainer}>
                                {ROOM_TYPES.map(type => (
                                    <TouchableOpacity
                                        key={type}
                                        style={[
                                            styles.chip,
                                            formData.room_type === type && styles.chipActive,
                                        ]}
                                        onPress={() => handleChange('room_type', type)}>
                                        <Text
                                            style={[
                                                styles.chipText,
                                                formData.room_type === type && styles.chipTextActive,
                                            ]}>
                                            {type}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </ScrollView>
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Furnishing Status *</Text>
                        <View style={styles.chipContainer}>
                            {FURNISHING_STATUS.map(status => (
                                <TouchableOpacity
                                    key={status}
                                    style={[
                                        styles.chip,
                                        formData.furnishing_status === status && styles.chipActive,
                                    ]}
                                    onPress={() => handleChange('furnishing_status', status)}>
                                    <Text
                                        style={[
                                            styles.chipText,
                                            formData.furnishing_status === status &&
                                            styles.chipTextActive,
                                        ]}>
                                        {status}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Carpet Area (sq.ft)</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="1000"
                            value={formData.carpet_area}
                            onChangeText={value => handleChange('carpet_area', value)}
                            keyboardType="numeric"
                        />
                    </View>
                </View>

                {/* Amenities */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Amenities</Text>
                    <View style={styles.chipContainer}>
                        {AMENITIES.map(amenity => (
                            <TouchableOpacity
                                key={amenity}
                                style={[
                                    styles.chip,
                                    formData.amenities.includes(amenity) && styles.chipActive,
                                ]}
                                onPress={() => toggleAmenity(amenity)}>
                                <Text
                                    style={[
                                        styles.chipText,
                                        formData.amenities.includes(amenity) &&
                                        styles.chipTextActive,
                                    ]}>
                                    {amenity}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                {/* Preferences */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Preferred Tenants</Text>
                    <View style={styles.chipContainer}>
                        {PREFERENCES.map(pref => (
                            <TouchableOpacity
                                key={pref}
                                style={[
                                    styles.chip,
                                    formData.preferences.includes(pref) && styles.chipActive,
                                ]}
                                onPress={() => togglePreference(pref)}>
                                <Text
                                    style={[
                                        styles.chipText,
                                        formData.preferences.includes(pref) && styles.chipTextActive,
                                    ]}>
                                    {pref}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                {/* Images */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Images *</Text>
                    <TouchableOpacity style={styles.imagePickerButton} onPress={pickImages}>
                        <Text style={styles.imagePickerText}>
                            📷 Select Images ({images.length})
                        </Text>
                    </TouchableOpacity>

                    {images.length > 0 && (
                        <ScrollView horizontal style={styles.imagePreview}>
                            {images.map((img, index) => (
                                <Image
                                    key={index}
                                    source={{ uri: img.uri }}
                                    style={styles.previewImage}
                                />
                            ))}
                        </ScrollView>
                    )}
                </View>

                {/* Submit Button */}
                <TouchableOpacity
                    style={[styles.submitButton, loading && styles.buttonDisabled]}
                    onPress={handleSubmit}
                    disabled={loading}>
                    {loading ? (
                        <ActivityIndicator color={COLORS.white} />
                    ) : (
                        <Text style={styles.submitButtonText}>Post Room</Text>
                    )}
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    content: {
        padding: 16,
    },
    header: {
        fontSize: 24,
        fontWeight: 'bold',
        color: COLORS.text,
        marginBottom: 24,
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
    inputGroup: {
        marginBottom: 16,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: COLORS.text,
        marginBottom: 8,
    },
    input: {
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 8,
        padding: 12,
        fontSize: 16,
        backgroundColor: COLORS.white,
    },
    textArea: {
        height: 100,
        textAlignVertical: 'top',
    },
    row: {
        flexDirection: 'row',
        gap: 12,
    },
    flex1: {
        flex: 1,
    },
    chipContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    chip: {
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: COLORS.border,
        backgroundColor: COLORS.white,
    },
    chipActive: {
        backgroundColor: COLORS.primary,
        borderColor: COLORS.primary,
    },
    chipText: {
        fontSize: 14,
        color: COLORS.text,
    },
    chipTextActive: {
        color: COLORS.white,
        fontWeight: 'bold',
    },
    imagePickerButton: {
        borderWidth: 2,
        borderColor: COLORS.primary,
        borderStyle: 'dashed',
        borderRadius: 8,
        padding: 20,
        alignItems: 'center',
        backgroundColor: COLORS.white,
    },
    imagePickerText: {
        fontSize: 16,
        color: COLORS.primary,
        fontWeight: '600',
    },
    imagePreview: {
        marginTop: 12,
    },
    previewImage: {
        width: 100,
        height: 100,
        borderRadius: 8,
        marginRight: 8,
    },
    submitButton: {
        backgroundColor: COLORS.primary,
        padding: 16,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: 10,
        marginBottom: 30,
    },
    buttonDisabled: {
        opacity: 0.6,
    },
    submitButtonText: {
        color: COLORS.white,
        fontSize: 16,
        fontWeight: 'bold',
    },
});

export default AddRoomScreen;