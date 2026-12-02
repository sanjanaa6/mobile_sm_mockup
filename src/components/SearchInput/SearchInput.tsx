/**
 * SearchInput Component with Debounce
 * Input field with Gluestack UI, camera icon, refresh/clear button
 */

import { Input } from "@/components/Input";
import { searchVehicles } from "@/features/vehicles/api";
import { useDebounce } from "@/hooks/useDebounce";
import { Spacing } from "@/theme";
import { useAppTheme } from "@/styles";
import { VehicleSearchResponse, VehicleSuggestion } from "@/types/vehicle";
import { Ionicons } from "@expo/vector-icons";
import { Box, Pressable } from "@gluestack-ui/themed";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, Keyboard, StyleSheet } from "react-native";

import { SearchSuggestions } from "./SearchSuggestions";

export interface SearchInputProps {
  onSelectSuggestion?: (suggestion: VehicleSuggestion) => void;
  onSearchResults?: (results: VehicleSuggestion[]) => void;
  onSearchStart?: () => void;
  debounceDelay?: number;
  placeholder?: string;
  value?: string;
  onChangeText?: (text: string) => void;
  /** Called when the camera icon is tapped */
  onCameraPress?: () => void;
  /** Shows a spinner on the camera icon while the plate API call is in-flight */
  isCameraLoading?: boolean;
}


export function SearchInput({
  onSelectSuggestion,
  onSearchResults,
  onSearchStart,
  debounceDelay = 500,
  placeholder = "Enter Reg. Number...",
  value: controlledValue,
  onChangeText: controlledOnChangeText,
  onCameraPress,
  isCameraLoading = false,
}: SearchInputProps) {
  const { colors } = useAppTheme();
  // Support both controlled and uncontrolled modes
  const [internalValue, setInternalValue] = useState("");
  const value = controlledValue !== undefined ? controlledValue : internalValue;
  const setValue = controlledOnChangeText || setInternalValue;

  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [searchResponse, setSearchResponse] =
    useState<VehicleSearchResponse | null>(null);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [nextCursor, setNextCursor] = useState<string | undefined>(undefined);

  // Use ref to track if component is mounted
  const isMounted = useRef(true);
  // Set to true when a suggestion is selected; cleared on next debounce cycle
  const justSelected = useRef(false);

  const debouncedValue = useDebounce(value, debounceDelay);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      isMounted.current = false;
    };
  }, []);

  // Search effect
  useEffect(() => {
    const performSearch = async () => {
      // Skip API call when value was just set by selecting a suggestion
      if (justSelected.current) {
        justSelected.current = false;
        return;
      }

      // Clear suggestions if less than 3 characters
      if (debouncedValue.length < 3) {
        if (isMounted.current) {
          setSearchResponse(null);
          setShowSuggestions(false);
          setIsLoading(false);
        }
        onSearchResults?.([]);
        return;
      }

      if (isMounted.current) {
        setIsLoading(true);
        setNextCursor(undefined);
      }
      onSearchStart?.();

      try {
        console.log("🔍 Starting search for:", debouncedValue);
        const response = await searchVehicles(debouncedValue, undefined, 5);
        console.log("✅ Search response:", response);

        if (isMounted.current) {
          setSearchResponse(response);
          setNextCursor(response.meta?.nextCursor);
          // Only show suggestions if we have data (don't show error messages)
          const shouldShow = response.success && response.data.length > 0;
          setShowSuggestions(shouldShow);
          onSearchResults?.(response.data || []);
        }
      } catch (error) {
        console.error("❌ Search error:", error);
        // Don't show error messages in UI
        if (isMounted.current) {
          setSearchResponse(null);
          setShowSuggestions(false);
          onSearchResults?.([]);
        }
      } finally {
        if (isMounted.current) {
          console.log("🏁 Setting isLoading to false");
          setIsLoading(false);
        }
      }
    };

    performSearch();
  }, [debouncedValue, onSearchResults, onSearchStart]);

  const handleChangeText = useCallback(
    (text: string) => {
      justSelected.current = false;
      setValue(text);
      // Only show suggestions if we already have results
      if (
        text.length >= 2 &&
        searchResponse?.data &&
        searchResponse.data.length > 0
      ) {
        setShowSuggestions(true);
      } else if (text.length < 3) {
        setShowSuggestions(false);
      }
    },
    [setValue, searchResponse],
  );

  const handleSelectSuggestion = useCallback(
    (suggestion: VehicleSuggestion) => {
      justSelected.current = true;
      setValue(suggestion.registration_number);
      setShowSuggestions(false);
      setSearchResponse(null);
      Keyboard.dismiss();
      onSelectSuggestion?.(suggestion);
    },
    [setValue, onSelectSuggestion],
  );

  const handleLoadMore = useCallback(async () => {
    const cursor = nextCursor || searchResponse?.meta?.nextCursor;
    if (!cursor) {
      console.log("No cursor available for load more");
      return;
    }

    setIsLoadingMore(true);
    try {
      console.log("📄 Loading more with cursor:", cursor);
      const response = await searchVehicles(value, cursor, 5);

      if (response.success && searchResponse && isMounted.current) {
        const updatedResponse: VehicleSearchResponse = {
          ...response,
          data: [...(searchResponse.data || []), ...(response.data || [])],
        };
        setSearchResponse(updatedResponse);
        setNextCursor(response.meta?.nextCursor);
        onSearchResults?.(updatedResponse.data || []);
      }
    } catch (error) {
      console.error("Load more error:", error);
    } finally {
      if (isMounted.current) {
        setIsLoadingMore(false);
      }
    }
  }, [value, nextCursor, searchResponse, onSearchResults]);

  const handleClear = useCallback(() => {
    setValue("");
    setSearchResponse(null);
    setShowSuggestions(false);
    setNextCursor(undefined);
    setIsLoading(false);
  }, [setValue]);

  const handleInputBlur = useCallback(() => {
    // Delay hiding suggestions to allow click on suggestion
    setTimeout(() => {
      if (isMounted.current) {
        setShowSuggestions(false);
      }
    }, 200);
  }, []);

  const handleInputFocus = useCallback(() => {
    // Don't re-show suggestions if user just selected a vehicle
    if (justSelected.current) return;
    if (value.length >= 3) {
      // Only show suggestions if we have data (don't show error messages)
      if (searchResponse?.data && searchResponse.data.length > 0) {
        setShowSuggestions(true);
      }
    }
  }, [value, searchResponse]);

  const renderRightIcon = () => {
    if (isLoading) {
      return <ActivityIndicator size="small" color={colors.brand.primary} />;
    }

    if (value.length > 0) {
      return (
        <Pressable onPress={handleClear}>
          <Ionicons name="close-circle" size={20} color={colors.text.secondary} />
        </Pressable>
      );
    }

    return null;
  };

  const renderLeftIcon = () => {
    if (isCameraLoading) {
      return <ActivityIndicator size="small" color={colors.brand.primary} />;
    }
    return (
      <Pressable onPress={onCameraPress} disabled={!onCameraPress}>
        <Ionicons
          name="camera"
          size={24}
          color={onCameraPress ? colors.brand.primary : colors.text.secondary}
        />
      </Pressable>
    );
  };

  return (
    <Box position="relative" style={styles.container}>
      <Box position="relative">
        <Input
          placeholder={placeholder}
          placeholderTextColor={colors.text.tertiary}
          value={value}
          onChangeText={handleChangeText}
          onBlur={handleInputBlur}
          onFocus={handleInputFocus}
          autoCapitalize="characters"
          autoCorrect={false}
          leftIcon={renderLeftIcon()}
          rightIcon={renderRightIcon()}
        />

        <SearchSuggestions
          response={searchResponse}
          isVisible={showSuggestions}
          isLoading={isLoading}
          isLoadingMore={isLoadingMore}
          onSelect={handleSelectSuggestion}
          onLoadMore={handleLoadMore}
          selectedValue={value}
        />
      </Box>
    </Box>
  );
}

const styles = StyleSheet.create({
  container: {
    zIndex: 100,
    marginHorizontal: Spacing.md,
  },
});
