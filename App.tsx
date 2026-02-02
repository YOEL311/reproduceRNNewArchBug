import { StyleSheet, Text, View } from 'react-native';
import { A11yOrder, useFocusOrder } from 'react-native-a11y';
import Animated, {
  Extrapolation,
  FadeInDown,
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    paddingVertical: 30,
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 20,
  },
  box: {
    padding: 20,
    backgroundColor: '#e3f2fd',
    marginVertical: 10,
    borderRadius: 8,
  },
  animatedText: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#1976d2',
  },
  content: {
    padding: 20,
  },
  contentText: {
    fontSize: 16,
    marginBottom: 10,
  },
});

const MIN_Y = 10;

/**
 * Minimal reproduction of react-native-a11y crash with Fabric
 *
 * Bug: A11yOrder + Animated.View with scroll causes refs to be null
 * during Fabric's async rendering, resulting in NullPointerException
 */
export default function App2(): JSX.Element {
  const { a11yOrder, refs } = useFocusOrder(2);
  const yPosition = useSharedValue(0);
  const headerHeight = useSharedValue(150);

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      yPosition.value = event.contentOffset.y;
    },
  });

  const animationStyle = useAnimatedStyle(
    () => ({
      transform: [
        {
          scale: interpolate(
            yPosition.value,
            [MIN_Y, headerHeight.value],
            [1, 0.3],
            { extrapolateRight: Extrapolation.CLAMP },
          ),
        },
      ],
    }),
    [yPosition, headerHeight.value],
  );

  return (
    <View style={styles.container}>
      <Animated.ScrollView onScroll={scrollHandler} scrollEventThrottle={16}>
        <View style={styles.header}>
          <Text style={styles.title}>react-native-a11y + Fabric Bug</Text>
          <Text style={styles.subtitle}>Scroll down to trigger the crash</Text>

          <Animated.View
            entering={FadeInDown}
            onLayout={(e) => {
              headerHeight.value = e.nativeEvent.layout.height;
            }}>
            <A11yOrder a11yOrder={a11yOrder}>
              <View ref={refs[0]}>
                <Text>Component 1</Text>
              </View>

              <View ref={refs[1]}>
                <Animated.View style={animationStyle}>
                  <Text style={styles.animatedText}>Animated Component</Text>
                </Animated.View>
              </View>
            </A11yOrder>
          </Animated.View>
        </View>

        <View style={styles.content}>
          {[...Array(50)].map((_, i) => (
            <Text key={`line-${i}`} style={styles.contentText}>
              Line {i + 1} - Keep scrolling...
            </Text>
          ))}
        </View>
      </Animated.ScrollView>
    </View>
  );
}
