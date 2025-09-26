# BIGFILES - Streaming CSV Processor


## 🚀 Features

- **Streaming CSV Generation**: Creates 1M+ records without memory constraints
- **Online Statistics**: Real-time calculation of mean, standard deviation, min/max using Welford's algorithm
- **Memory-Efficient Processing**: Processes files of any size using Node.js streams
- **Modular Architecture**: Clean separation of concerns with dedicated modules
- **Comprehensive Testing**: Unit tests with Vitest for all components

## 📊 Data Structure

### Input CSV Format
```csv
id,order_id,customer_id,total,fecha
1,12345,678,150.25,2023-03-15T10:30:00.000Z
2,12346,679,89.99,2023-03-15T11:45:00.000Z
```

### Output Aggregated Format
```csv
year_month,count,min,max,mean,stddev
2023-03,1250,5.00,999.99,245.6789,156.234567
2023-04,1180,12.50,850.00,198.4567,142.123456
```

## 🏗️ Architecture

### Core Modules

#### `src/generator.ts` - Streaming CSV Generator
- **Purpose**: Generates large CSV files using Node.js streams
- **Key Concepts**:
  - **Backpressure Handling**: Uses `drain` events to prevent memory overflow
  - **Random Data Generation**: Creates realistic sales data with proper date ranges
  - **Stream Piping**: Chains `format` stream to `writeStream` for efficient I/O

```typescript
// Example: Generate 100K records
await generateCsv('sales.csv', 100000);
```

#### `src/processor.ts` - Streaming CSV Processor
- **Purpose**: Reads and aggregates CSV data by year-month
- **Key Concepts**:
  - **Stream Processing**: Processes data row-by-row without loading entire file
  - **Date Parsing**: Extracts year-month from ISO datetime strings
  - **Map-based Aggregation**: Groups statistics by time periods

```typescript
// Example: Process and aggregate
await processCsv('sales.csv', 'monthly_stats.csv');
```

#### `src/utils/stats.ts` - Online Statistics Engine
- **Purpose**: Calculates running statistics using Welford's algorithm
- **Key Concepts**:
  - **Welford's Algorithm**: Online calculation of mean and variance in O(1) space
  - **Numerical Stability**: Avoids precision loss in floating-point arithmetic
  - **Sample Statistics**: Uses Bessel's correction for unbiased variance

```typescript
// Example: Calculate running stats
let stats = createRunningStats();
stats = pushSample(stats, 100.50);
stats = pushSample(stats, 200.75);
const result = finalize(stats); // { count: 2, mean: 150.625, stddev: 70.89... }
```

## 🔧 Installation & Usage

### Prerequisites
- Node.js 18+ (ESM support required)
- npm or yarn

### Setup
```bash
# Clone and install dependencies
git clone <repository>
cd bigfiles
npm install
```

### Commands

#### Generate and Process (Full Pipeline)
```bash
npm run start
# Generates data.csv (1M rows) → processes → creates aggregated.csv
```

#### Individual Operations
```bash
# Generate CSV only
npm run generate
# Environment variables: OUT=filename.csv, ROWS=1000000

# Process existing CSV
npm run process  
# Environment variables: IN=input.csv, OUT=output.csv

# Run tests
npm test
```

### Environment Variables
- `ROWS`: Number of records to generate (default: 1,000,000)
- `OUT`: Output filename for generation (default: data.csv)
- `IN`: Input filename for processing (default: data.csv)
- `AGG_OUT`: Aggregated output filename (default: aggregated.csv)

## 🧪 Testing

The project includes comprehensive tests covering:

### Statistics Module Tests
- Welford algorithm accuracy
- Edge cases (empty datasets, single values)
- Numerical precision validation

### Generator Tests
- Correct row count generation
- Streaming behavior verification
- File size validation

### Processor Tests
- Monthly aggregation accuracy
- Statistical calculation correctness
- Date parsing and grouping

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch
```

## 📈 Performance Characteristics

### Memory Usage
- **Generator**: O(1) - constant memory regardless of file size
- **Processor**: O(M) - where M is number of unique year-month combinations
- **Statistics**: O(1) - online algorithm maintains constant space

### Time Complexity
- **Generation**: O(N) - linear in number of records
- **Processing**: O(N) - single pass through data
- **Statistics**: O(1) per sample - constant time updates

### Benchmarks (approximate)
- 1M records generation: ~15-30 seconds
- 1M records processing: ~10-20 seconds
- Memory usage: <100MB regardless of file size

## 🔬 Technical Concepts

### Streaming Architecture
- **Backpressure**: Automatic flow control when downstream is slower
- **Pipe Chaining**: Efficient data flow through multiple transform streams
- **Memory Efficiency**: Never loads entire dataset into RAM

### Statistical Algorithms
- **Welford's Online Algorithm**: Incremental mean and variance calculation
- **Bessel's Correction**: Unbiased sample variance (n-1 denominator)
- **Numerical Stability**: Avoids catastrophic cancellation in floating-point math

### Date Processing
- **ISO 8601 Parsing**: Standard datetime format handling
- **UTC Normalization**: Consistent timezone handling
- **Year-Month Extraction**: Efficient grouping key generation

## 🛠️ Development

### Project Structure
```
bigfiles/
├── src/
│   ├── generator.ts      # CSV generation logic
│   ├── processor.ts      # CSV processing and aggregation
│   ├── index.ts          # Main entry point
│   └── utils/
│       └── stats.ts      # Statistical utilities
├── tests/
│   ├── generator.test.ts # Generator tests
│   ├── processor.test.ts # Processor tests
│   └── stats.test.ts     # Statistics tests
├── package.json          # Dependencies and scripts
└── tsconfig.json         # TypeScript configuration
```

### Key Dependencies
- **@fast-csv/format**: High-performance CSV writing
- **@fast-csv/parse**: Streaming CSV parsing
- **date-fns**: Date manipulation utilities
- **tsx**: TypeScript execution without compilation
- **vitest**: Fast testing framework

## 🎯 Use Cases

This project demonstrates patterns useful for:
- **ETL Pipelines**: Extract, transform, and load large datasets
- **Data Analytics**: Real-time statistical calculations
- **Log Processing**: Stream-based log file analysis
- **Financial Data**: High-volume transaction processing
- **IoT Data**: Continuous sensor data aggregation

## 📝 License

MIT License - feel free to use this code for learning and commercial projects.
