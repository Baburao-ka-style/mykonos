// Dishes and prices transcribed from the restaurant's own menu PDF
// (linked from linktr.ee/mykonos.nashik). Update prices here only.
//
// Item format: [name, price, tags?, note?]
//   price : number, or an array that lines up with the group's `cols`
//   tags  : 's' = marked Signature on the menu, 'j' = marked Jain on the menu

export const chapters = [
  {
    id: 'start', title: 'To start',
    groups: [
      { name: 'Breads', items: [
        ['Cheese Garlic Pull-Apart Bread', 350, 's'], ['Pesto Cheese Garlic Pull-Apart Bread', 450, 's'],
        ['Garlic Bread Foot Long', 260], ['Cheese Garlic Bread Foot Long', 340],
        ['Chilli Cheese Garlic Bread Foot Long', 340], ['Onion Tomato Capsicum Foot Long', 340],
      ] },
      { name: 'Open toast', items: [
        ['Pesto & Burrata with Guacamole', 450, 's', 'Cherry tomato'], ['Double Cream Cheese with Marmalade', 395, 's'],
        ['Feta Cheese & Guacamole', 395], ['Cream Cheese & Pesto', 395, '', 'Baby tomatoes and basil'],
        ['Cream Cheese, Grilled Mushroom & Herbs', 395],
      ] },
      { name: 'Soups', items: [
        ['Tomato Soup', 195, 'j'], ['Sweet Corn Soup', 195, 'j', 'Plain or veg'], ['Manchow Soup', 195, 'j'],
        ['Lemon Coriander Clear Soup', 195, 'j'], ['Japanese Miso Soup', 250, '', 'Tofu, edamame and greens'],
        ['American Wild Mushroom Soup', 250, '', 'Clear or creamy'], ['Veg. Tom Yum Soup', 250],
        ['Cheese & Broccoli Dim Sum Soup', 290],
      ] },
      { name: 'Salads', items: [
        ['Green Salad', 180], ['Avocado with Exotic Veggies', 395, 'j'], ['Edamame Beans & Corn', 395, 'j'],
      ] },
      { name: 'Crispy & fries', items: [
        ['Classic French Fries', 195, '', 'Salted or peri peri'], ['Potato Wedges', 195],
        ['New York Style Fries', 275], ['Cheese Jalapeno Poppers', 325, 'j'],
      ] },
    ],
  },
  {
    id: 'sushi', title: 'Sushi & dim sum',
    groups: [
      { name: 'Sushi', cols: ['6 pcs', '9 pcs', '12 pcs'], items: [
        ['Avocado Cucumber & Cream Cheese', [390, 625, 950], 'sj'], ['Summer Green', [295, 550, 800], 'j'],
        ['Avocado & Greens', [350, 600, 900], 'j'], ['Just Guacamole', [350, 600, 900]],
        ['Edamame with Truffle Oil', [350, 600, 900]], ['Mushroom & Wild Mushroom', [350, 600, 900]],
      ] },
      { name: 'For the table', items: [
        ['Assorted Sushi Boat', 1500], ['Dim Sum Platter', 695, '', '12 pieces'],
      ] },
      { name: 'Dim sum', cols: ['4 pcs', '8 pcs'], items: [
        ['Classic Veg.', [275, 450]], ['Corn Spinach & Cheese', [275, 450]], ['Broccoli & Cheese', [295, 475]],
        ['Exotic Veg. & Edamame', [295, 475], '', 'With lemon grass'],
      ] },
    ],
  },
  {
    id: 'oriental', title: 'Ramen & oriental',
    groups: [
      { name: 'Ramen bowls', items: [
        ['Ramen with Tofu, Bok Choy & Summer Greens', 375, 's'],
        ['Spicy Ramen with Mushrooms & Summer Greens', 375, 's'],
      ] },
      { name: 'Mains', items: [
        ['Thai Red Curry with Steam Rice', 420, 's'], ['Thai Green Curry with Steam Rice', 420],
        ['Stir Fried Black Rice with Edamame & Cilantro', 445, 's'], ['Thai Peanut Curry with Black Rice', 470, 's'],
        ['Pan Fried Noodles', 470], ['Exotic Fried Rice with Edamame', 375],
        ['Paneer & Greens in Hot Garlic Sauce', 345], ['Mushroom & Wild Mushroom in Schezwan Sauce', 345],
        ['Singapori Noodles with Broccoli & Bell Peppers', 320], ['Burnt Garlic Fried Rice', 320],
        ['Classic Veg. Fried Rice', 295, 'j'], ['Classic Hakka Noodles', 295, 'j'],
      ] },
      { name: 'Starters', items: [
        ['Crispy Corn', 270, 's'], ['Crispy Honey Chilli Potatoes', 320, 's'], ['Crispy Veg.', 320, 's'],
        ['Sweet Chilli Water Chestnut', 345, 's'], ['Dragon Potatoes', 270], ['Indian Subz Manchurian Dry', 270, 'j'],
        ['Classic Spring Roll', 295, 'j'], ['Crispy Lotus Stem', 320], ['Stir Fried Mushrooms', 345],
        ['Black Pepper Mushrooms', 345], ['Hot N Sweet Paneer', 345, 'j'], ['Kung Pao Paneer', 345],
        ['Paneer Schezwan', 345], ['Pan Tossed Dim Sum', 375, '', '6 pieces'], ['Stir Fried Exotic Vegetables', 380],
      ] },
    ],
  },
  {
    id: 'pizza', title: 'Pizza',
    note: 'Neapolitan 12″ or Roman thin crust 15″. Extra burrata ₹150.',
    groups: [
      { name: 'Cheese', cols: ['Marinara', 'Pesto'], items: [
        ['Classic Margherita', [525, 595], 'j'], ['Double Cheese Margherita', [625, 695], 'j'],
        ['Mozzarella & Parmesan', [650, 720], 'j'], ['Mozzarella & Burrata', [695, 765], 'j'],
      ] },
      { name: 'Veggies', cols: ['Marinara', 'Pesto'], items: [
        ['Roasted Garlic Pesto', [null, 625]], ['Tomato & Capsicum', [570, 640], 'j'],
        ['Onion, Tomato & Capsicum', [570, 640]],
        ['Farm Fresh', [620, 690], 'j', 'Corn, bell peppers, olives, jalapenos'],
        ['Garden Delight', [620, 690], 'j', 'Baby corn, red paprika, olives'],
      ] },
      { name: 'Mushroom', cols: ['Marinara', 'Pesto'], items: [
        ['Onion & Mushroom', [625, 695]], ['Mushroom Overload', [650, 720]],
        ['Mushroom Mania', [650, 720]], ['Mushroom & Veggies', [695, 765]],
      ] },
      { name: 'Paneer & cocktail', cols: ['Marinara', 'Pesto'], items: [
        ['Paneer Tikka', [625, 695], 'j'], ['Paneer Chilli', [625, 695], 'j'], ['Paneer Mania', [625, 695], 'j'],
        ['Paneer & Veggies', [695, 765], 'j'], ['Cocktail', [695, 765], 'j'],
        ['Cocktail with Burrata', [795, 865], 'j'],
      ] },
    ],
  },
  {
    id: 'pasta', title: 'Pasta & baked',
    note: 'Served with two slices of bread toasted in olive oil. Choose spaghetti, rigatoni or farfalle for pasta.',
    groups: [
      { name: 'Pasta', items: [
        ['Marinara', 420, 'sj'], ['Marinara & Cream Cheese Fusion', 420, 'sj'],
        ['Spinach in Carbonara Sauce', 420, 'sj'], ['Arrabbiata', 420, 'j'], ['Alfredo', 420, 'j'],
        ['Pesto', 450, 'j'], ['Aglio Olio E Peperoncino', 375],
      ] },
      { name: 'Baked', items: [
        ['Cannelloni', 450, 'sj'], ['Lasagna', 500, 's'], ['Lasagna Roll Ups', 520, 's'],
        ['Baked Vegetables', 420], ['Mac & Cheese', 550],
      ] },
      { name: 'Ravioli', items: [
        ['Olive & Pesto Ravioli', 420], ['Pomodoro Ravioli', 420], ['Pink Sauce Ravioli', 450],
        ['Baked Pomodoro Ravioli & Yellow Cheese', 520],
      ] },
    ],
  },
  {
    id: 'mexican', title: 'Mexican & Lebanese',
    groups: [
      { name: 'Plates & wraps', items: [
        ['Falafel with Hummus', 320, 's'], ['Falafel Salad Bowl', 350], ['Paneer Burrito Wrap', 320, 's'],
        ['Paneer Burrito Wrap with Yellow Cheese', 420], ['Mexican Herb Rice', 320],
      ] },
      { name: 'Nachos', items: [
        ['Loaded Baked Nachos with Yellow Cheese', 425, 'sj'],
        ['Nachos Overload', 350, 'j', 'Bean, salsa, guacamole, sour cream'],
        ['Nachos with Salsa & Cheese Sauce', 295, 'j'],
      ] },
      { name: 'Dips', cols: ['Small', 'Large'], items: [
        ['Jain, Classic Garlic or Beetroot Hummus', [75, 140]],
        ['Pesto Hummus or Mexican Cheese', [95, 160]], ['Salsa', [60, 100]],
      ] },
    ],
  },
  {
    id: 'sizzlers', title: 'Tandoor & sizzlers',
    groups: [
      { name: 'Sizzlers', items: [
        ['Chestnuts & Edamame in Red Sauce', 695, 'sj'], ['Stir Fried Exotic Vegetable', 695, 'sj'],
        ['Mushroom Overload in Creamy Garlic Sauce', 695, 's'], ['Exotic Broccoli', 675],
        ['Paneer Tikka', 640], ['Assorted Dimsum', 640, '', '5 pieces'],
        ['Traditional Indian Style Aloo Tikki', 625],
      ] },
      { name: 'From the tandoor', items: [
        ['Paneer Tikka', 350, 's'], ['Cheese Tandoori Malai Broccoli', 350],
        ['Stuffed Tandoori Aloo', 325], ['Veg. Seekh Kabab', 325],
      ] },
    ],
  },
  {
    id: 'indian', title: 'Indian mains',
    groups: [
      { name: 'Paneer', items: [
        ['Paneer Lababdar', 385, 'sj'], ['Paneer Tikka Masala', 385, 'j'], ['Paneer Bhurji', 355, 'j'],
        ['Paneer Butter Masala', 355, 'j'], ['Paneer Kadai or Handi', 350], ['Paneer Lazeez', 350, 'j'],
        ['Palak Paneer', 320, 'j'],
      ] },
      { name: 'Dal & rice', items: [
        ['World’s Best Dal Makhani', 300, 'sj'], ['Sabz Biryani', 320, 'sj'], ['Desi Ghee Dal Tadka', 235, 'j'],
        ['Desi Ghee Dal Fry', 235, 'j'], ['Desi Ghee Dal Khichdi', 320, 'j'], ['Sabz Pulao', 300, 'j'],
        ['Jeera Rice', 250],
      ] },
      { name: 'Kaju, kofta & tawa', items: [
        ['Kofta-E-Lazeez', 450, 'sj'], ['Birbali Kofta', 375, 'j'], ['Kofta-E-Kadai', 375],
        ['Kaju Masala', 350, 'j'], ['Kaju Matar Masala', 350, 'j'], ['Malai Kofta', 350, 'j'],
        ['Mushroom Tawa', 350, 's'], ['Paneer Tawa', 350],
      ] },
      { name: 'Mushroom & vegetable', items: [
        ['Methi Malai Mushroom', 350, 's'], ['Deewani Handi', 320, 'sj'], ['Makhani Mushroom', 350],
        ['Mushroom Masala', 350], ['Veg. Lababdar', 320, 'j'], ['Veg. Keema Masala', 320, 'j'],
        ['Dum Aloo Punjabi', 320], ['Mix Veg.', 300, 'j'],
      ] },
      { name: 'Breads', items: [
        ['Garlic Naan', 135], ['Cheese Naan', 135], ['Chilli Cheese Garlic Naan', 160],
        ['Lal Mirch Lachha Paratha', 80], ['Lachha Paratha', 70], ['Naan', 70], ['Roti', 50],
        ['Pyaaz Paneer Paratha with Raita', 225],
      ] },
    ],
  },
  {
    id: 'sweet', title: 'Coffee & dessert',
    groups: [
      { name: 'Dessert', cols: ['1 pc', '2 pcs'], items: [
        ['World’s Best Gulab Jamun', [40, 75], 's'], ['Grilled Pineapple with Ice Cream', [195, 275]],
      ] },
      { name: 'Sundae & shakes', items: [
        ['Sizzling Brownie Sundae', 275], ['Naughty Nutella', 275], ['Crunchy Kit Kat', 250],
        ['Kiddish Oreo', 250], ['Twist Brownie', 250],
      ] },
      { name: 'Special coffee', items: [
        ['Traditional Affogato', 220, 's'], ['Vietnamese', 220], ['Cold Brew', 220],
        ['Cold Brew with Tonic', 220], ['Cold Brew with Ginger Ale', 220],
      ] },
      { name: 'Hot & iced coffee', items: [
        ['Espresso Shot', 150], ['Cappuccino', 200], ['Café Latte', 220], ['Café Mocha', 220], ['Americano', 220],
        ['Iced Classic Latte', 220], ['Iced Vanilla Latte', 250], ['Iced Hazelnut Latte', 250], ['Dark Mocha Latte', 250],
      ] },
      { name: 'Tea & lassi', items: [
        ['Premium Indian Tea', 135], ['Darjeeling Tea', 175, '', 'First flush'],
        ['Green Tea', 150, '', 'Lemon and honey'], ['Punjabi Lassi', 150], ['Sweet Lassi', 125], ['Butter Milk', 80],
      ] },
    ],
  },
];

// Ingredients come from the menu. Layer colours and proportions are an
// illustration. Layers are listed from the bottom of the glass up.
export const drinks = [
  { name: 'Sweet Sunrise', price: 255, layers: [
    ['Orange juice', '#ff9d1e', 34], ['Pineapple juice', '#ffc83d', 24], ['Grapefruit', '#ff6a55', 24], ['Orange bitter', '#d8321f', 18]] },
  { name: 'Coconut Kiss', price: 225, layers: [
    ['Rose syrup', '#e0447f', 24], ['Pineapple juice', '#ffe08a', 36], ['Coconut syrup', '#fff8ec', 40]] },
  { name: 'Deep Blue Tower', price: 220, layers: [
    ['Blue curacao', '#0b4fd6', 30], ['Triple shake syrup', '#2f8df0', 18], ['Pineapple and lime', '#8fe0d0', 27], ['Sparkling water', '#dff6ff', 25]] },
  { name: 'Call on the Beach', price: 225, layers: [
    ['Passion fruit syrup', '#f58a07', 18], ['Orange juice', '#ffab2e', 28], ['Pineapple and lime', '#ffdb5c', 24], ['Cranberry juice', '#c3163f', 30]] },
  { name: 'Orange Detoxi Fire', price: 225, layers: [
    ['Beetroot', '#7c0f45', 22], ['Ginger and rock salt', '#e2a33c', 18], ['Pineapple juice', '#ffd24a', 26], ['Orange juice and mint', '#ff8b1a', 34]] },
  { name: 'Watermelon Mojito', price: 195, layers: [
    ['Fresh watermelon', '#ef3b52', 42], ['Lime juice', '#cfe86a', 20], ['Fresh mint', '#57a860', 16], ['Lemon chunks', '#f6efa0', 22]] },
];

// From the restaurant's separate Midnight Menu PDF.
export const midnight = [
  ['Railway Veg. Cutlet', 175, '2 pieces'],
  ['Hashbrown', 180, '4 pieces'],
  ['Club Sandwich', 225, ''],
  ['Veg. Biryani with Raita', 295, ''],
  ['Dal Makhani with Jeera Rice', 350, ''],
  ['Paneer Lababdar, Butter Chapati', 395, '4 chapatis'],
  ['Loaded Baked Nachos', 425, 'Signature'],
  ['Shrikhand', 110, 'Signature'],
];

// From the restaurant's Party Packages PDF. GST is extra.
export const packages = [
  { id: 'k1', name: 'Kitty 1', price: 649, min: 10, kitty: true,
    has: ['1 drink', '2 appetizers', '1 oriental or continental main', '1 dessert'] },
  { id: 'k2', name: 'Kitty 2', price: 799, min: 10, kitty: true,
    has: ['2 drinks', '2 appetizers', '1 pasta', '1 pizza', '1 dessert'] },
  { id: 'p1', name: 'Party 1', price: 699, min: 40,
    has: ['1 mocktail or iced tea', '1 soup', '1 tandoori appetizer', '2 mains: 1 paneer, 1 veg', 'Dal, rice and 2 Indian breads', '3 accompaniments', 'Ice cream with chocolate sauce'] },
  { id: 'p2', name: 'Party 2', price: 799, min: 40,
    has: ['2 mocktails or iced teas', '1 soup', '2 appetizers', '3 oriental or continental mains', '1 dessert'] },
  { id: 'p3', name: 'Party 3', price: 1049, min: 40,
    has: ['2 drinks', '1 crunchies', '2 oriental appetizers', '1 cheese garlic bread', '1 pasta and 1 pizza', '1 oriental main', '2 desserts'] },
  { id: 'p4', name: 'Party 4', price: 1399, min: 40,
    has: ['2 drinks', '2 dim sum and 2 sushi', '2 oriental appetizers', '1 pull-apart bread', '1 pasta and 1 pizza', '1 oriental main', '2 desserts'] },
];
