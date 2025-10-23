import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    ScrollView,
    StyleSheet,
} from 'react-native';
import { COLORS, ROOM_TYPES, FURNISHING_STATUS, INDIAN_CITIES } from '../../utils/constants';

const SearchScreen = ({ navigation }) => {
    const [filters, setFilters] = useState({
        city: '',
        minPrice: '',
        maxPrice: '',
        roomType: '',
        furnishingStatus: '',
    });

    const handleChange = (field, value) => {
        setFilters({ ...filters, [field]: value });
    };

    const handleSearch = () => {
        navigation.navigate('Home', { filters });
    };

    const clearFilters = () => {
        setFilters({
            city: '',
            minPrice: '',
            maxPrice: '',
            roomType: '',
            furnishingStatus: '',
        });
    };

    return (
        <ScrollView style={styles.container}>
            <View style={styles.content}>
                <Text style={styles.header}>Search Filters</Text>

                {/* City */}
                <View style={styles.section}>
                    <Text style={styles.label}>City</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Enter city"
                        value={filters.city}
                        onChangeText={value => handleChange('city', value)}
                    />
                    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                        <View style={styles.chipContainer}>
                            {INDIAN_CITIES.slice(0, 10).map(city => (
                                <TouchableOpacity
                                    key={city}
                                    style={[
                                        styles.chip,
                                        filters.city === city && styles.chipActive,
                                    ]}
                                    onPress={() => handleChange('city', city)}>
                                    <Text
                                        style={[
                                            styles.chipText,
                                            filters.city === city && styles.chipTextActive,
                                        ]}>
                                        {city}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </ScrollView>
                </View>

                {/* Price Range */}
                <View style={styles.section}>
                    <Text style={styles.label}>Price Range (₹/month)</Text>
                    <View style={styles.row}>
                        <TextInput
                            style={[styles.input, styles.flex1]}
                            placeholder="Min"
                            value={filters.minPrice}
                            onChangeText={value => handleChange('minPrice', value)}
                            keyboardType="numeric"
                        />
                        <Text style={styles.separator}>-</Text>
                        <TextInput
                            style={[styles.input, styles.flex1]}
                            placeholder="Max"
                            value={filters.maxPrice}
                            onChangeText={value => handleChange('maxPrice', value)}
                            keyboardType="numeric"
                        />
                    </View>
                </View>

                {/* Room Type */}
                <View style={styles.section}>
                    <Text style={styles.label}>Room Type</Text>
                    <View style={styles.chipContainer}>
                        {ROOM_TYPES.map(type => (
                            <TouchableOpacity
                                key={type}
                                style={[
                                    styles.chip,
                                    filters.roomType === type && styles.chipActive,
                                ]}
                                onPress={() =>
                                    handleChange('roomType', filters.roomType === type ? '' : type)
                                }>
                                <Text
                                    style={[
                                        styles.chipText,
                                        filters.roomType === type && styles.chipTextActive,
                                    ]}>
                                    {type}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                {/* Furnishing Status */}
                <View style={styles.section}>
                    <Text style={styles.label}>Furnishing Status</Text>
                    <View style={styles.chipContainer}>
                        {FURNISHING_STATUS.map(status => (
                            <TouchableOpacity
                                key={status}
                                style={[
                                    styles.chip,
                                    filters.furnishingStatus === status && styles.chipActive,
                                ]}
                                onPress={() =>
                                    handleChange(
                                        'furnishingStatus',
                                        filters.furnishingStatus === status ? '' : status,
                                    )
                                }>
                                <Text
                                    style={[
                                        styles.chipText,
                                        filters.furnishingStatus === status && styles.chipTextActive,
                                    ]}>
                                    {status}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                {/* Buttons */}
                <View style={styles.buttonContainer}>
                    <TouchableOpacity
                        style={[styles.button, styles.clearButton]}
                        onPress={clearFilters}>
                        <Text style={styles.clearButtonText}>Clear All</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.button, styles.searchButton]}
                        onPress={handleSearch}>
                        <Text style={styles.searchButtonText}>Apply Filters</Text>
                    </TouchableOpacity>
                </View>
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
    label: {
        fontSize: 16,
        fontWeight: '600',
        color: COLORS.text,
        marginBottom: 12,
    },
    input: {
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 8,
        padding: 12,
        fontSize: 16,
        backgroundColor: COLORS.white,
        marginBottom: 12,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    flex1: {
        flex: 1,
    },
    separator: {
        fontSize: 20,
        color: COLORS.textLight,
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
    buttonContainer: {
        flexDirection: 'row',
        gap: 12,
        marginTop: 10,
    },
    button: {
        flex: 1,
        padding: 16,
        borderRadius: 8,
        alignItems: 'center',
    },
    clearButton: {
        backgroundColor: COLORS.white,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    clearButtonText: {
        color: COLORS.text,
        fontSize: 16,
        fontWeight: 'bold',
    },
    searchButton: {
        backgroundColor: COLORS.primary,
    },
    searchButtonText: {
        color: COLORS.white,
        fontSize: 16,
        fontWeight: 'bold',
    },
});

export default SearchScreen;