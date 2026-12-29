import React, { useMemo, useState } from "react";
import {
  Alert,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

type Food = {
  id: number;
  name: string;
  restaurant: string;
  category: string;
  price: number;
  rating: number;
  emoji: string;
  delivery: number;
  veg: boolean;
};

type CartItem = Food & { quantity: number };

type Order = {
  id: number;
  items: CartItem[];
  total: number;
  status: string;
  date: string;
};

const FOODS: Food[] = [
  { id: 1, name: "Idli & Vada", restaurant: "Sri Tiffins", category: "Breakfast", price: 60, rating: 4.5, emoji: "🥣", delivery: 20, veg: true },
  { id: 2, name: "Masala Dosa", restaurant: "Dosa Corner", category: "Breakfast", price: 80, rating: 4.6, emoji: "🥞", delivery: 20, veg: true },
  { id: 3, name: "Veg Meals", restaurant: "Andhra Meals", category: "Lunch", price: 100, rating: 4.4, emoji: "🍛", delivery: 25, veg: true },
  { id: 4, name: "Veg Biryani", restaurant: "Biryani House", category: "Lunch", price: 140, rating: 4.5, emoji: "🍚", delivery: 25, veg: true },
  { id: 5, name: "Chicken Biryani", restaurant: "Biryani House", category: "Lunch", price: 180, rating: 4.7, emoji: "🍗", delivery: 25, veg: false },
  { id: 6, name: "Veg Burger", restaurant: "Burger Hub", category: "Fast Food", price: 120, rating: 4.2, emoji: "🍔", delivery: 20, veg: true },
  { id: 7, name: "Chicken Wrap", restaurant: "Wrap Station", category: "Fast Food", price: 150, rating: 4.4, emoji: "🌯", delivery: 20, veg: false },
  { id: 8, name: "Fried Rice", restaurant: "Wok Express", category: "Dinner", price: 130, rating: 4.3, emoji: "🍜", delivery: 25, veg: true },
  { id: 9, name: "Paneer Rice", restaurant: "Wok Express", category: "Dinner", price: 160, rating: 4.5, emoji: "🍚", delivery: 25, veg: true },
  { id: 10, name: "Pizza", restaurant: "Pizza Point", category: "Fast Food", price: 220, rating: 4.6, emoji: "🍕", delivery: 30, veg: true },
];

const CATEGORIES = ["All", "Breakfast", "Lunch", "Dinner", "Fast Food"];

export default function SmartBiteApp() {
  const [screen, setScreen] = useState("Home");
  const [budget, setBudget] = useState("3000");
  const [ordersTarget, setOrdersTarget] = useState("20");
  const [spent, setSpent] = useState(0);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [favorites, setFavorites] = useState<number[]>([]);
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [vegOnly, setVegOnly] = useState(false);
  const [sort, setSort] = useState("recommended");
  const [name, setName] = useState("Student");
  const [showProfileEdit, setShowProfileEdit] = useState(false);

  const monthlyBudget = Number(budget) || 0;
  const targetOrders = Number(ordersTarget) || 0;
  const perOrderBudget = targetOrders > 0 ? monthlyBudget / targetOrders : 0;
  const remaining = Math.max(monthlyBudget - spent, 0);
  const usedPercent = monthlyBudget > 0 ? Math.min((spent / monthlyBudget) * 100, 100) : 0;

  const cartSubtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const cartDelivery = cart.length ? Math.max(...cart.map((item) => item.delivery)) : 0;
  const cartTotal = cartSubtotal + cartDelivery;

  const filteredFoods = useMemo(() => {
    let list = FOODS.filter((food) => {
      const categoryMatch = category === "All" || food.category === category;
      const searchMatch =
        food.name.toLowerCase().includes(search.toLowerCase()) ||
        food.restaurant.toLowerCase().includes(search.toLowerCase());
      const vegMatch = !vegOnly || food.veg;
      return categoryMatch && searchMatch && vegMatch;
    });

    if (sort === "priceLow") list = [...list].sort((a, b) => a.price - b.price);
    if (sort === "priceHigh") list = [...list].sort((a, b) => b.price - a.price);
    if (sort === "rating") list = [...list].sort((a, b) => b.rating - a.rating);
    if (sort === "budget") list = [...list].sort((a, b) => Math.abs(a.price - perOrderBudget) - Math.abs(b.price - perOrderBudget));

    return list;
  }, [category, search, vegOnly, sort, perOrderBudget]);

  const recommendedFoods = useMemo(
    () => FOODS.filter((food) => food.price <= perOrderBudget + 30).sort((a, b) => Math.abs(a.price - perOrderBudget) - Math.abs(b.price - perOrderBudget)).slice(0, 6),
    [perOrderBudget]
  );

  const toggleFavorite = (id: number) => {
    setFavorites((current) =>
      current.includes(id) ? current.filter((x) => x !== id) : [...current, id]
    );
  };

  const addToCart = (food: Food) => {
    setCart((current) => {
      const existing = current.find((item) => item.id === food.id);
      if (existing) {
        return current.map((item) =>
          item.id === food.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...current, { ...food, quantity: 1 }];
    });
    Alert.alert("Added to cart", `${food.name} was added to your cart.`);
  };

  const changeQuantity = (id: number, delta: number) => {
    setCart((current) =>
      current
        .map((item) =>
          item.id === id ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const placeOrder = () => {
    if (!cart.length) {
      Alert.alert("Cart is empty", "Add some food before placing an order.");
      return;
    }

    const newOrder: Order = {
      id: Date.now(),
      items: cart,
      total: cartTotal,
      status: "Preparing",
      date: new Date().toLocaleDateString(),
    };

    setOrders((current) => [newOrder, ...current]);
    setSpent((current) => current + cartTotal);
    setCart([]);
    setScreen("Orders");
    Alert.alert("Order placed", "Your demo order has been placed successfully.");
  };

  const renderFoodCard = (food: Food) => (
    <View key={food.id} style={styles.foodCard}>
      <View style={styles.foodImage}>
        <Text style={styles.foodEmoji}>{food.emoji}</Text>
      </View>
      <View style={styles.foodInfo}>
        <View style={styles.rowBetween}>
          <Text style={styles.foodName}>{food.name}</Text>
          <TouchableOpacity onPress={() => toggleFavorite(food.id)}>
            <Text style={styles.heart}>{favorites.includes(food.id) ? "❤️" : "♡"}</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.restaurant}>{food.restaurant}</Text>
        <Text style={styles.rating}>⭐ {food.rating}  •  {food.veg ? "🌱 Veg" : "🍗 Non-Veg"}</Text>
        <View style={styles.rowBetween}>
          <Text style={styles.foodPrice}>₹{food.price}</Text>
          <TouchableOpacity style={styles.smallButton} onPress={() => addToCart(food)}>
            <Text style={styles.smallButtonText}>+ Add</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  const renderHome = () => (
    <ScrollView contentContainerStyle={styles.page}>
      <View style={styles.hero}>
        <Text style={styles.logo}>🍽️ SmartBite</Text>
        <Text style={styles.heroTitle}>Eat well. Spend wisely.</Text>
        <Text style={styles.heroText}>AI-style food recommendations designed around your student budget.</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Set your monthly plan</Text>
        <Text style={styles.label}>Monthly food budget</Text>
        <TextInput style={styles.input} keyboardType="numeric" value={budget} onChangeText={setBudget} placeholder="3000" />
        <Text style={styles.label}>Expected orders per month</Text>
        <TextInput style={styles.input} keyboardType="numeric" value={ordersTarget} onChangeText={setOrdersTarget} placeholder="20" />
        <View style={styles.statRow}>
          <View style={styles.stat}>
            <Text style={styles.statValue}>₹{perOrderBudget.toFixed(0)}</Text>
            <Text style={styles.statLabel}>Per order</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statValue}>₹{remaining.toFixed(0)}</Text>
            <Text style={styles.statLabel}>Remaining</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.primaryButton} onPress={() => setScreen("Discover")}>
          <Text style={styles.primaryText}>🔍 Find My Food</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Monthly budget</Text>
        <View style={styles.rowBetween}>
          <Text>Spent ₹{spent.toFixed(0)}</Text>
          <Text>₹{monthlyBudget.toFixed(0)}</Text>
        </View>
        <View style={styles.progressBackground}>
          <View style={[styles.progress, { width: `${usedPercent}%` }]} />
        </View>
        <Text style={styles.muted}>{usedPercent.toFixed(0)}% used</Text>
      </View>

      <Text style={styles.sectionTitle}>Best matches for ₹{perOrderBudget.toFixed(0)}</Text>
      {recommendedFoods.length ? recommendedFoods.map(renderFoodCard) : <Text style={styles.muted}>Set a budget to see recommendations.</Text>}
    </ScrollView>
  );

  const renderDiscover = () => (
    <ScrollView contentContainerStyle={styles.page}>
      <Text style={styles.screenTitle}>Discover Food 🍴</Text>
      <TextInput style={styles.input} value={search} onChangeText={setSearch} placeholder="Search food or restaurant" />

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chips}>
        {CATEGORIES.map((item) => (
          <TouchableOpacity key={item} style={[styles.chip, category === item && styles.chipActive]} onPress={() => setCategory(item)}>
            <Text style={[styles.chipText, category === item && styles.chipTextActive]}>{item}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View style={styles.filterRow}>
        <TouchableOpacity style={[styles.filter, vegOnly && styles.filterActive]} onPress={() => setVegOnly(!vegOnly)}>
          <Text>🌱 Veg only</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.filter} onPress={() => setSort(sort === "rating" ? "recommended" : "rating")}>
          <Text>⭐ Rating</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.filter} onPress={() => setSort(sort === "priceLow" ? "priceHigh" : "priceLow")}>
          <Text>₹ Price</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.muted}>Budget target: ₹{perOrderBudget.toFixed(0)} per order</Text>
      {filteredFoods.map(renderFoodCard)}
    </ScrollView>
  );

  const renderCart = () => (
    <ScrollView contentContainerStyle={styles.page}>
      <Text style={styles.screenTitle}>Your Cart 🛒</Text>
      {!cart.length ? (
        <View style={styles.empty}>
          <Text style={styles.emptyEmoji}>🛒</Text>
          <Text style={styles.emptyTitle}>Your cart is empty</Text>
          <Text style={styles.muted}>Add food from Discover to start an order.</Text>
          <TouchableOpacity style={styles.primaryButton} onPress={() => setScreen("Discover")}>
            <Text style={styles.primaryText}>Browse Food</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          {cart.map((item) => (
            <View style={styles.cartItem} key={item.id}>
              <Text style={styles.foodEmoji}>{item.emoji}</Text>
              <View style={styles.foodInfo}>
                <Text style={styles.foodName}>{item.name}</Text>
                <Text>₹{item.price} × {item.quantity}</Text>
              </View>
              <View style={styles.quantity}>
                <TouchableOpacity style={styles.qtyButton} onPress={() => changeQuantity(item.id, -1)}><Text>−</Text></TouchableOpacity>
                <Text>{item.quantity}</Text>
                <TouchableOpacity style={styles.qtyButton} onPress={() => changeQuantity(item.id, 1)}><Text>+</Text></TouchableOpacity>
              </View>
            </View>
          ))}
          <View style={styles.card}>
            <Text style={styles.rowText}>Subtotal <Text>₹{cartSubtotal.toFixed(0)}</Text></Text>
            <Text style={styles.rowText}>Delivery <Text>₹{cartDelivery.toFixed(0)}</Text></Text>
            <View style={styles.divider} />
            <Text style={styles.total}>Total  ₹{cartTotal.toFixed(0)}</Text>
            <TouchableOpacity style={styles.primaryButton} onPress={placeOrder}>
              <Text style={styles.primaryText}>Place Order</Text>
            </TouchableOpacity>
          </View>
        </>
      )}
    </ScrollView>
  );

  const renderOrders = () => (
    <ScrollView contentContainerStyle={styles.page}>
      <Text style={styles.screenTitle}>My Orders 📦</Text>
      {!orders.length ? (
        <View style={styles.empty}>
          <Text style={styles.emptyEmoji}>📦</Text>
          <Text style={styles.emptyTitle}>No orders yet</Text>
          <Text style={styles.muted}>Your placed demo orders will appear here.</Text>
        </View>
      ) : (
        orders.map((order) => (
          <View style={styles.card} key={order.id}>
            <View style={styles.rowBetween}>
              <Text style={styles.foodName}>Order #{String(order.id).slice(-5)}</Text>
              <Text style={styles.status}>{order.status}</Text>
            </View>
            <Text style={styles.muted}>{order.date}</Text>
            {order.items.map((item) => (
              <Text key={item.id} style={styles.rowText}>{item.name} × {item.quantity}</Text>
            ))}
            <Text style={styles.total}>Total ₹{order.total.toFixed(0)}</Text>
          </View>
        ))
      )}
    </ScrollView>
  );

  const renderBudget = () => (
    <ScrollView contentContainerStyle={styles.page}>
      <Text style={styles.screenTitle}>Budget Tracker 📊</Text>
      <View style={styles.card}>
        <Text style={styles.bigNumber}>₹{monthlyBudget.toFixed(0)}</Text>
        <Text style={styles.muted}>Monthly budget</Text>
        <View style={styles.progressBackground}>
          <View style={[styles.progress, { width: `${usedPercent}%` }]} />
        </View>
        <View style={styles.statRow}>
          <View style={styles.stat}><Text style={styles.statValue}>₹{spent.toFixed(0)}</Text><Text style={styles.statLabel}>Spent</Text></View>
          <View style={styles.stat}><Text style={styles.statValue}>₹{remaining.toFixed(0)}</Text><Text style={styles.statLabel}>Remaining</Text></View>
          <View style={styles.stat}><Text style={styles.statValue}>{orders.length}</Text><Text style={styles.statLabel}>Orders</Text></View>
        </View>
      </View>
      <View style={styles.tip}>
        <Text style={styles.tipTitle}>💡 SmartBite Tip</Text>
        <Text>Try to keep each order around ₹{perOrderBudget.toFixed(0)} or less to stay within your monthly target.</Text>
      </View>
    </ScrollView>
  );

  const renderFavorites = () => {
    const favoriteFoods = FOODS.filter((food) => favorites.includes(food.id));
    return (
      <ScrollView contentContainerStyle={styles.page}>
        <Text style={styles.screenTitle}>Favorites ❤️</Text>
        {!favoriteFoods.length ? (
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>❤️</Text>
            <Text style={styles.emptyTitle}>No favorites yet</Text>
            <Text style={styles.muted}>Tap ♡ on any food to save it here.</Text>
          </View>
        ) : favoriteFoods.map(renderFoodCard)}
      </ScrollView>
    );
  };

  const renderProfile = () => (
    <ScrollView contentContainerStyle={styles.page}>
      <Text style={styles.screenTitle}>Profile 👤</Text>
      <View style={styles.card}>
        <View style={styles.avatar}><Text style={styles.avatarText}>{name.charAt(0).toUpperCase()}</Text></View>
        <Text style={styles.profileName}>{name}</Text>
        <Text style={styles.muted}>SmartBite student account</Text>
        <TouchableOpacity style={styles.secondaryButton} onPress={() => setShowProfileEdit(!showProfileEdit)}>
          <Text>Edit Profile</Text>
        </TouchableOpacity>
        {showProfileEdit && (
          <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="Your name" />
        )}
      </View>
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Your preferences</Text>
        <Text style={styles.rowText}>Monthly budget: ₹{monthlyBudget.toFixed(0)}</Text>
        <Text style={styles.rowText}>Target orders: {targetOrders}</Text>
        <Text style={styles.rowText}>Favorites: {favorites.length}</Text>
      </View>
      <TouchableOpacity style={styles.secondaryButton} onPress={() => Alert.alert("SmartBite", "This is a complete offline project prototype. Real login and payment can be connected through a backend later.")}>
        <Text>About SmartBite</Text>
      </TouchableOpacity>
    </ScrollView>
  );

  const renderScreen = () => {
    if (screen === "Discover") return renderDiscover();
    if (screen === "Cart") return renderCart();
    if (screen === "Orders") return renderOrders();
    if (screen === "Budget") return renderBudget();
    if (screen === "Favorites") return renderFavorites();
    if (screen === "Profile") return renderProfile();
    return renderHome();
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.appHeader}>
        <Text style={styles.appHeaderTitle}>SmartBite</Text>
        <TouchableOpacity onPress={() => setScreen("Cart")}>
          <Text style={styles.cartIcon}>🛒 {cart.length ? `(${cart.length})` : ""}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.body}>{renderScreen()}</View>

      <View style={styles.bottomNav}>
        <NavItem icon="🏠" label="Home" active={screen === "Home"} onPress={() => setScreen("Home")} />
        <NavItem icon="🍴" label="Discover" active={screen === "Discover"} onPress={() => setScreen("Discover")} />
        <NavItem icon="📦" label="Orders" active={screen === "Orders"} onPress={() => setScreen("Orders")} />
        <NavItem icon="📊" label="Budget" active={screen === "Budget"} onPress={() => setScreen("Budget")} />
        <NavItem icon="👤" label="Profile" active={screen === "Profile"} onPress={() => setScreen("Profile")} />
      </View>
    </SafeAreaView>
  );
}

function NavItem({
  icon,
  label,
  active,
  onPress,
}: {
  icon: string;
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity style={styles.navItem} onPress={onPress}>
      <Text style={styles.navIcon}>{icon}</Text>
      <Text style={[styles.navLabel, active && styles.navActive]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#f7f7f7" },
  body: { flex: 1 },
  appHeader: {
    height: 58,
    paddingHorizontal: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#ffffff",
    borderBottomWidth: 1,
    borderBottomColor: "#eeeeee",
  },
  appHeaderTitle: { fontSize: 22, fontWeight: "800" },
  cartIcon: { fontSize: 18 },
  page: { padding: 18, paddingBottom: 100 },
  hero: { paddingVertical: 12, marginBottom: 10 },
  logo: { fontSize: 30, fontWeight: "900" },
  heroTitle: { fontSize: 26, fontWeight: "800", marginTop: 8 },
  heroText: { color: "#666", lineHeight: 22, marginTop: 7 },
  screenTitle: { fontSize: 28, fontWeight: "900", marginBottom: 16 },
  card: { backgroundColor: "#fff", borderRadius: 18, padding: 18, marginBottom: 16, borderWidth: 1, borderColor: "#e8e8e8" },
  sectionTitle: { fontSize: 20, fontWeight: "800", marginBottom: 12 },
  label: { fontSize: 14, fontWeight: "700", marginTop: 8, marginBottom: 6 },
  input: { height: 50, borderWidth: 1, borderColor: "#d8d8d8", borderRadius: 12, paddingHorizontal: 14, fontSize: 16, backgroundColor: "#fff", marginBottom: 12 },
  primaryButton: { backgroundColor: "#111", borderRadius: 12, padding: 15, alignItems: "center", marginTop: 12 },
  primaryText: { color: "#fff", fontWeight: "800", fontSize: 16 },
  secondaryButton: { borderWidth: 1, borderColor: "#ccc", borderRadius: 12, padding: 13, alignItems: "center", marginTop: 12 },
  statRow: { flexDirection: "row", justifyContent: "space-between", gap: 8, marginVertical: 10 },
  stat: { flex: 1, backgroundColor: "#f5f5f5", borderRadius: 12, padding: 12, alignItems: "center" },
  statValue: { fontSize: 19, fontWeight: "900" },
  statLabel: { color: "#777", marginTop: 3, fontSize: 12 },
  progressBackground: { height: 12, backgroundColor: "#e8e8e8", borderRadius: 10, overflow: "hidden", marginTop: 12 },
  progress: { height: "100%", backgroundColor: "#111", borderRadius: 10 },
  muted: { color: "#707070", marginTop: 5 },
  foodCard: { backgroundColor: "#fff", borderRadius: 16, padding: 12, marginBottom: 12, flexDirection: "row", borderWidth: 1, borderColor: "#e8e8e8" },
  foodImage: { width: 74, height: 74, borderRadius: 14, backgroundColor: "#f1f1f1", justifyContent: "center", alignItems: "center", marginRight: 12 },
  foodEmoji: { fontSize: 36 },
  foodInfo: { flex: 1 },
  foodName: { fontSize: 16, fontWeight: "800" },
  restaurant: { color: "#666", marginTop: 3 },
  rating: { color: "#555", fontSize: 12, marginVertical: 5 },
  foodPrice: { fontSize: 17, fontWeight: "900", marginTop: 6 },
  heart: { fontSize: 23 },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  smallButton: { backgroundColor: "#111", borderRadius: 9, paddingVertical: 8, paddingHorizontal: 12 },
  smallButtonText: { color: "#fff", fontWeight: "800" },
  foodTitle: { fontSize: 21, fontWeight: "900", marginBottom: 12 },
  chips: { marginBottom: 10 },
  chip: { borderWidth: 1, borderColor: "#ccc", borderRadius: 20, paddingVertical: 9, paddingHorizontal: 14, marginRight: 8, backgroundColor: "#fff" },
  chipActive: { backgroundColor: "#111", borderColor: "#111" },
  chipText: { fontWeight: "600" },
  chipTextActive: { color: "#fff" },
  filterRow: { flexDirection: "row", gap: 7, marginBottom: 12 },
  filter: { borderWidth: 1, borderColor: "#ddd", paddingVertical: 9, paddingHorizontal: 10, borderRadius: 10, backgroundColor: "#fff" },
  filterActive: { backgroundColor: "#e8f5e9" },
  cartItem: { backgroundColor: "#fff", borderRadius: 14, padding: 12, marginBottom: 10, flexDirection: "row", alignItems: "center", borderWidth: 1, borderColor: "#e8e8e8" },
  quantity: { flexDirection: "row", alignItems: "center", gap: 9 },
  qtyButton: { width: 30, height: 30, borderRadius: 8, backgroundColor: "#eee", justifyContent: "center", alignItems: "center" },
  rowText: { fontSize: 16, marginVertical: 6, flexDirection: "row", justifyContent: "space-between" },
  divider: { height: 1, backgroundColor: "#eee", marginVertical: 10 },
  total: { fontSize: 20, fontWeight: "900", marginTop: 8 },
  status: { backgroundColor: "#e8f5e9", paddingHorizontal: 9, paddingVertical: 5, borderRadius: 10, fontWeight: "700" },
  empty: { alignItems: "center", padding: 45, backgroundColor: "#fff", borderRadius: 18 },
  emptyEmoji: { fontSize: 48, marginBottom: 10 },
  emptyTitle: { fontSize: 20, fontWeight: "800" },
  bigNumber: { fontSize: 38, fontWeight: "900" },
  tip: { backgroundColor: "#fff8df", borderRadius: 16, padding: 16, marginBottom: 16 },
  tipTitle: { fontSize: 18, fontWeight: "800", marginBottom: 6 },
  avatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: "#111", justifyContent: "center", alignItems: "center", alignSelf: "center" },
  avatarText: { color: "#fff", fontSize: 32, fontWeight: "900" },
  profileName: { fontSize: 24, fontWeight: "900", textAlign: "center", marginTop: 10 },
  bottomNav: { height: 68, backgroundColor: "#fff", borderTopWidth: 1, borderTopColor: "#e8e8e8", flexDirection: "row", justifyContent: "space-around", alignItems: "center" },
  navItem: { alignItems: "center", minWidth: 55 },
  navIcon: { fontSize: 20 },
  navLabel: { fontSize: 10, color: "#777", marginTop: 2 },
  navActive: { color: "#111", fontWeight: "900" },
});
