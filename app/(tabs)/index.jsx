import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Switch,
  Alert,
  Platform,
} from 'react-native';

// Mock Data Structure
const initialMenuItems = [
  { id: 1, name: "Spaghetti Bolognese", price: 18, description: "Classic Italian pasta dish.", course: "Main", vegetarian: false },
  { id: 2, name: "Caprese Salad", price: 12, description: "Fresh mozzarella and tomatoes.", course: "Starter", vegetarian: true },
  { id: 3, name: "Chocolate Lava Cake", price: 8, description: "Warm chocolate dessert.", course: "Dessert", vegetarian: true },
  { id: 4, name: "Grilled Salmon", price: 25, description: "Served with asparagus.", course: "Main", vegetarian: false },
];

const allCourses = ['Starter', 'Main', 'Dessert', 'Drink'];

// --- Utility Components ---


const InputField = ({ label, placeholder, value, onChange, keyboardType = 'default' }) => (
  <View style={styles.inputContainer}>
    <Text style={styles.inputLabel}>{label}</Text>
    <TextInput
      style={styles.textInput}
      placeholder={placeholder}
      value={value}
      onChangeText={onChange}
      keyboardType={keyboardType}
      placeholderTextColor="#a0a0a0"
    />
  </View>
);


const Button = ({ children, onClick, variant = 'primary', style = {} }) => {
  let buttonStyle = styles.buttonPrimary;
  let textStyle = styles.buttonTextPrimary;

  if (variant === 'secondary') {
    buttonStyle = styles.buttonSecondary;
    textStyle = styles.buttonTextSecondary;
  } else if (variant === 'danger') {
    buttonStyle = styles.buttonDanger;
    textStyle = styles.buttonTextPrimary; // Danger text is also white
  }

  return (
    <TouchableOpacity onPress={onClick} style={[styles.buttonBase, buttonStyle, style]} activeOpacity={0.8}>
      <Text style={[styles.buttonTextBase, textStyle]}>{children}</Text>
    </TouchableOpacity>
  );
};



const CourseSelect = ({ label, value, onChange, options }) => {
  const [isOpen, setIsOpen] = useState(false);

  // Fallback simplified selection for RN environment
  return (
    <View style={styles.selectContainer}>
      <Text style={styles.inputLabel}>{label}</Text>
      <TouchableOpacity
        onPress={() => setIsOpen(!isOpen)}
        style={styles.selectToggle}
      >
        <Text>{value}</Text>
        <Text style={{ fontSize: 18 }}>▼</Text>
      </TouchableOpacity>
      {isOpen && (
        <View style={styles.selectOptions}>
          {options.map((option) => (
            <TouchableOpacity
              key={option}
              onPress={() => {
                onChange(option);
                setIsOpen(false);
              }}
              style={styles.selectOption}
            >
              <Text style={value === option ? { fontWeight: 'bold', color: '#3b82f6' } : {}}>{option}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
};

// --- Screen Components ---

// 1. Splash Screen
const SplashScreen = ({ navigate }) => (
  <View style={styles.splashContainer}>
    <Text style={styles.splashTitle}>Christophell Menu</Text>
    <Text style={styles.splashSubtitle}>Welcome to Christophell's Menu</Text>
    <Button onClick={() => navigate('main')} style={styles.splashButton}>
      Click here to proceed
    </Button>
  </View>
);

// 2. Add Menu Item Screen

const AddItemScreen = ({ navigate, addMenuItem }) => {
  const [dishName, setDishName] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [course, setCourse] = useState(allCourses[0]);

  const handleSave = () => {
    if (!dishName || !price || !description || isNaN(parseFloat(price))) {
      Alert.alert('Validation Error', 'Please fill in all fields correctly.');
      return;
    }

    const newItem = {
      id: Date.now(),
      name: dishName,
      price: parseFloat(price),
      description: description,
      course: course,
      vegetarian: false, // Default to false
    };

    addMenuItem(newItem);
    navigate('main');
  };

  return (
    <ScrollView style={styles.screenScroll} contentContainerStyle={styles.screenContent}>
      <Text style={styles.screenTitle}>Add Menu Item</Text>
      <InputField label="Dish name" placeholder="E.g., Chicken Curry" value={dishName} onChange={setDishName} />
      <InputField label="Price" placeholder="E.g., 15.50" value={price} onChange={setPrice} keyboardType="numeric" />
      <InputField label="Description" placeholder="A brief description of the dish" value={description} onChange={setDescription} />

      <CourseSelect label="Select the course" value={course} onChange={setCourse} options={allCourses} />

      <View style={styles.buttonGroup}>
        <Button onClick={handleSave} style={{ flex: 1 }}>SAVE</Button>
        <Button onClick={() => navigate('main')} variant="secondary" style={{ flex: 1 }}>Cancel</Button>
      </View>
    </ScrollView>
  );
};


const FilterItemScreen = ({ navigate, setFilters, currentFilters }) => {
  const [category, setCategory] = useState(currentFilters.category);
  const [maxPrice, setMaxPrice] = useState(currentFilters.maxPrice === 9999 ? '' : String(currentFilters.maxPrice));
  const [vegetarian, setVegetarian] = useState(currentFilters.vegetarian);

  const courseOptions = ['All', ...allCourses];

  const handleApply = () => {
    const finalPrice = maxPrice ? parseFloat(maxPrice) : 9999;
    if (maxPrice && isNaN(finalPrice)) {
      Alert.alert('Validation Error', 'Max Price must be a valid number.');
      return;
    }
    setFilters({ category, maxPrice: finalPrice, vegetarian });
    navigate('main');
  };

  return (
    <ScrollView style={styles.screenScroll} contentContainerStyle={styles.screenContent}>
      <Text style={styles.screenTitle}>Filter Menu Item</Text>

      {/* Category Dropdown */}
      <CourseSelect label="Category" value={category} onChange={setCategory} options={courseOptions} />

      {/* Price Input (Simulating "All" or a max price filter) */}
      <InputField
          label="Max Price"
          placeholder="Max Price (Leave blank for All)"
          value={maxPrice}
          onChange={setMaxPrice}
          keyboardType="numeric"
      />

      {/* Vegetarian Checkbox/Switch */}
      <View style={styles.switchContainer}>
        <Text style={styles.switchLabel}>Vegetarian Only</Text>
        <Switch
          trackColor={{ false: "#767577", true: "#81b0ff" }}
          thumbColor={vegetarian ? "#3b82f6" : "#f4f3f4"}
          ios_backgroundColor="#3e3e3e"
          onValueChange={() => setVegetarian(!vegetarian)}
          value={vegetarian}
        />
      </View>

      <View style={styles.buttonGroup}>
        <Button onClick={handleApply} style={{ flex: 1 }}>Apply</Button>
        <Button onClick={() => navigate('main')} variant="secondary" style={{ flex: 1 }}>Back</Button>
      </View>
    </ScrollView>
  );
};

// 4. Main Menu Screen
/* MainMenuScreenProps type removed: not needed in JS files */

const MainMenuScreen = ({ navigate, menuItems, filters }) => {

  const filteredItems = useMemo(() => {
    return menuItems.filter(item => {
      // 1. Category Filter
      const categoryMatch = filters.category === 'All' || item.course === filters.category;

      // 2. Price Filter
      const priceMatch = item.price <= filters.maxPrice;

      // 3. Vegetarian Filter
      const vegetarianMatch = !filters.vegetarian || item.vegetarian === true;

      return categoryMatch && priceMatch && vegetarianMatch;
    });
  }, [menuItems, filters]);


  const menuStats = useMemo(() => {
    const total = filteredItems.length;
    let totalPrice = 0;
    const coursePrices = {};

    filteredItems.forEach(item => {
      totalPrice += item.price;
      coursePrices[item.course] = (coursePrices[item.course] || 0) + item.price;
    });

    const numCourses = Object.keys(coursePrices).length;
    const avgPrice = total > 0 ? (totalPrice / total).toFixed(2) : '0.00';
    const avgPricePerCourse = totalPrice > 0 && numCourses > 0 ? (totalPrice / numCourses).toFixed(2) : '0.00';

    return { total, avgPricePerCourse, avgPrice };

  }, [filteredItems]);


  return (
    <View style={styles.mainScreenContainer}>
      <ScrollView style={styles.menuScrollView} contentContainerStyle={styles.menuScrollContent}>
        <View style={styles.statsCard}>
          <Text style={styles.statsTitle}>Christophell's Menu</Text>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>Total number of items:</Text>
            <Text style={styles.statValue}>{menuStats.total}</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>Average price per item:</Text>
            <Text style={styles.statValue}>${menuStats.avgPrice}</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>Average price per course:</Text>
            <Text style={styles.statValue}>${menuStats.avgPricePerCourse}</Text>
          </View>
        </View>

        <Text style={styles.menuItemsTitle}>Menu Items ({filteredItems.length} filtered)</Text>
        {filteredItems.map(item => (
          <View key={item.id} style={styles.menuItemCard}>
            <View style={styles.menuItemHeader}>
              <Text style={styles.menuItemName}>{item.name}</Text>
              <Text style={styles.menuItemPrice}>${item.price.toFixed(2)}</Text>
            </View>
            <Text style={styles.menuItemDetail}>{item.course} {item.vegetarian && ' (Veg)'}</Text>
          </View>
        ))}
        {filteredItems.length === 0 && (
          <View style={styles.noItemsContainer}>
            <Text style={styles.noItemsText}>No items found matching the current filters.</Text>
          </View>
        )}
      </ScrollView>

      <View style={styles.mainMenuButtons}>
        <Button onClick={() => navigate('add')} style={{ flex: 1 }}>Add Menu Item</Button>
        <Button onClick={() => navigate('filter')} variant="secondary" style={{ flex: 1 }}>Filter Menu Item</Button>
      </View>
    </View>
  );
};


// --- Main Application Component (App) ---

const initialFilters = { category: 'All', maxPrice: 9999, vegetarian: false };

const App = () => {
  const [currentScreen, setCurrentScreen] = useState('splash');
  const [menuItems, setMenuItems] = useState(initialMenuItems);
  const [filters, setFilters] = useState(initialFilters);

  const navigate = (screen) => setCurrentScreen(screen);

  const addMenuItem = (newItem) => {
    setMenuItems(prev => [...prev, newItem]);
  };

  const setFilterState = (newFilters) => {
    setFilters(newFilters);
  };

  const renderScreen = () => {
    switch (currentScreen) {
      case 'splash':
        return <SplashScreen navigate={navigate} />;
      case 'add':
        return <AddItemScreen navigate={navigate} addMenuItem={addMenuItem} />;
      case 'filter':
        return <FilterItemScreen navigate={navigate} setFilters={setFilterState} currentFilters={filters} />;
      case 'main':
      default:
        return <MainMenuScreen navigate={navigate} menuItems={menuItems} filters={filters} />;
    }
  };

  return (
    <View style={styles.appContainer}>
      <View style={styles.appContent}>
        {renderScreen()}
      </View>
    </View>
  );
};

// --- React Native Styles ---

const styles = StyleSheet.create({
  // App Shell
  appContainer: {
    flex: 1,
    backgroundColor: '#f3f4f6', // gray-100
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  appContent: {
    width: '100%',
    maxWidth: 400, // max-w-sm
    height: '80%', // h-[80vh] approximation
    backgroundColor: '#ffffff', // bg-white
    borderRadius: 16, // rounded-2xl
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 8, // shadow-2xl equivalent
    borderWidth: 1,
    borderColor: '#e5e7eb', // border-gray-200
    overflow: 'hidden',
  },

  // Utility Components - InputField
  inputContainer: {
    width: '100%',
    marginBottom: 12,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '500', // font-medium
    color: '#374151', // text-gray-700
    marginBottom: 4,
  },
  textInput: {
    width: '100%',
    padding: 12,
    borderWidth: 1,
    borderColor: '#d1d5db', // border-gray-300
    borderRadius: 8, // rounded-lg
    backgroundColor: '#fff',
  },

  // Utility Components - Button
  buttonBase: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 10, // rounded-xl
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2, // shadow-md
  },
  buttonTextBase: {
    fontWeight: '700', // font-bold
    fontSize: 16,
  },
  buttonPrimary: {
    backgroundColor: '#2563eb', // bg-blue-600
  },
  buttonTextPrimary: {
    color: '#ffffff',
  },
  buttonSecondary: {
    backgroundColor: '#e5e7eb', // bg-gray-200
  },
  buttonTextSecondary: {
    color: '#1f2937', // text-gray-800
  },
  buttonDanger: {
    backgroundColor: '#ef4444', // bg-red-500
  },
  buttonGroup: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 32,
  },

  // CourseSelect (Simplified RN style)
  selectContainer: {
    width: '100%',
    marginBottom: 24, // mb-6
  },
  selectToggle: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    backgroundColor: '#fff',
  },
  selectOptions: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    marginTop: 4,
    backgroundColor: '#fff',
    zIndex: 10, // Ensure it's above other elements
  },
  selectOption: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },


  // Screen Base
  screenScroll: {
    flex: 1,
    backgroundColor: '#ffffff', // bg-white
  },
  screenContent: {
    padding: 20,
  },
  screenTitle: {
    fontSize: 20, // text-2xl
    fontWeight: '600', // font-semibold
    color: '#1f2937', // text-gray-800
    marginBottom: 24, // mb-6
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb', // border-b
    paddingBottom: 8, // pb-2
  },

  // 1. Splash Screen
  splashContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    backgroundColor: '#f9fafb', // bg-gray-50
  },
  splashTitle: {
    fontSize: 32, // text-4xl
    fontWeight: '800', // font-extrabold
    color: '#111827', // text-gray-900
    marginBottom: 8, // mb-2
  },
  splashSubtitle: {
    fontSize: 18, // text-xl
    color: '#4b5563', // text-gray-600
    marginBottom: 32, // mb-8
  },
  splashButton: {
    width: '100%',
    maxWidth: 200, // max-w-xs approximation
  },

  // 3. Filter Screen
  switchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 32, // mb-8
    padding: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb', // border-gray-200
    borderRadius: 8, // rounded-lg
  },
  switchLabel: {
    fontWeight: '500', // font-medium
    color: '#374151', // text-gray-700
  },

  // 4. Main Menu Screen
  mainScreenContainer: {
    flex: 1,
    backgroundColor: '#f9fafb', // bg-gray-50
  },
  menuScrollView: {
    flex: 1,
  },
  menuScrollContent: {
    padding: 20,
    paddingBottom: 100, // Extra space for the fixed buttons at the bottom
  },
  statsCard: {
    backgroundColor: '#ffffff', // bg-white
    padding: 20,
    borderRadius: 12, // rounded-xl
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3, // shadow-lg
    marginBottom: 24, // mb-6
  },
  statsTitle: {
    fontSize: 18, // text-2xl approximation
    fontWeight: '700', // font-bold
    color: '#1f2937', // text-gray-800
    marginBottom: 16, // mb-4
  },
  statItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  statLabel: {
    fontWeight: '500', // font-medium
    color: '#4b5563', // text-gray-600
  },
  statValue: {
    fontWeight: '700', // font-bold
    color: '#2563eb', // text-blue-600
  },
  menuItemsTitle: {
    fontSize: 18, // text-xl
    fontWeight: '600', // font-semibold
    marginBottom: 12, // mb-3
    color: '#374151', // text-gray-700
  },
  menuItemCard: {
    backgroundColor: '#ffffff', // bg-white
    padding: 12,
    borderRadius: 8, // rounded-lg
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1, // shadow-sm
    marginBottom: 8, // mb-2
    borderLeftWidth: 4,
    borderLeftColor: '#60a5fa', // border-blue-400
  },
  menuItemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  menuItemName: {
    fontWeight: '600', // font-semibold
    color: '#1f2937', // text-gray-800
  },
  menuItemPrice: {
    fontSize: 16, // text-lg
    fontWeight: '700', // font-bold
    color: '#10b981', // text-green-600
  },
  menuItemDetail: {
    fontSize: 12, // text-sm
    color: '#6b7280', // text-gray-500
  },
  noItemsContainer: {
    alignItems: 'center',
    marginTop: 16, // mt-4
    padding: 16, // p-4
    backgroundColor: '#ffffff',
    borderRadius: 8,
  },
  noItemsText: {
    textAlign: 'center',
    color: '#6b7280', // text-gray-500
  },
  mainMenuButtons: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    padding: 20,
    gap: 12,
    backgroundColor: '#f9fafb', // Match screen background or a solid color
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
});

export default App;