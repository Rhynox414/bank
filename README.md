# 🚗 Mileage Calculator & Analytics

A comprehensive web-based Mileage Calculator with advanced analytics and data visualization. Track your fuel efficiency, calculate trip costs, and visualize trends over time.

## Features

### Core Calculations
- **Mileage Calculation**: Calculate fuel efficiency (distance / fuel used)
- **Trip Cost**: Calculate fuel cost per trip based on fuel price
- **Cost per Distance**: Calculate cost per km or mile
- **Unit Conversion**: Support for metric (km, litres) and imperial (miles, gallons) units

### Analytics & Visualization
- **Mileage Trend Chart**: Line chart showing fuel efficiency trends over time
- **Fuel Cost Comparison**: Bar chart comparing trip costs
- **Fuel Usage Distribution**: Doughnut chart showing fuel usage by vehicle
- **Statistics Dashboard**: 
  - Total trips
  - Average mileage
  - Total distance travelled
  - Total fuel cost

### Data Management
- **History Tracking**: Save and view all your trips
- **Multiple Vehicles**: Track different vehicles separately
- **Local Storage**: Data persists in browser localStorage
- **Filter by Vehicle**: View history filtered by specific vehicle
- **Delete Entries**: Remove individual trip records

### User Experience
- **Dark Automotive Theme**: Modern, eye-friendly dark theme with neon accents
- **Smooth Animations**: Animated result counters and transitions
- **Form Validation**: Real-time input validation with error messages
- **Responsive Design**: Works on desktop, tablet, and mobile devices

## How to Use

1. **Open the Application**
   - Simply open `index.html` in a modern web browser
   - No installation or server required

2. **Calculate Mileage**
   - Enter the distance travelled
   - Enter the fuel used
   - (Optional) Enter fuel price for cost calculations
   - (Optional) Enter vehicle name for tracking
   - Select your preferred units (km/miles, litres/gallons)
   - Click "Calculate"

3. **Save to History**
   - After calculating, click "Save to History" to store the trip
   - View all saved trips in the History section
   - Filter by vehicle using the dropdown

4. **View Analytics**
   - Charts automatically update when you save trips
   - Statistics dashboard shows aggregated data
   - Visualize trends and patterns over time

## Technical Details

### Technologies Used
- **HTML5**: Semantic structure
- **CSS3**: Modern styling with animations and responsive design
- **JavaScript (ES6+)**: Core logic and interactivity
- **Chart.js**: Data visualization library (via CDN)

### Browser Compatibility
- Chrome/Edge (recommended)
- Firefox
- Safari
- Opera

### Data Storage
- All data is stored in browser localStorage
- No external servers or databases required
- Data persists across browser sessions
- Can be cleared via browser settings or the "Clear All History" button

## File Structure

```
mileage-calculator/
├── index.html      # Main HTML structure
├── styles.css      # Styling and theme
├── script.js       # Core logic, calculations, charts
└── README.md       # Documentation
```

## Unit Conversions

The calculator handles automatic unit conversions:
- **Distance**: km ↔ miles (1 mile = 1.60934 km)
- **Fuel**: litres ↔ gallons (1 gallon = 3.78541 litres)

## Future Enhancements

Potential additions:
- Export data to CSV/Excel
- CO₂ emission calculations
- Fuel price trends tracking
- Multiple fuel type support
- Trip categories and tags
- Backup/restore functionality

## License

Free to use and modify for personal or commercial purposes.

---

**Enjoy tracking your fuel efficiency! 🛣️**

