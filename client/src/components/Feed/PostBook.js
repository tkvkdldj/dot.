//자유피드의 책 소개 (PostBook.js)
import { StyleSheet, Text, View, Image, ScrollView, } from "react-native";
import { Dimensions } from "react-native";
import PropTypes from "prop-types";
import { GRAY } from "../../colors";

const PostBook = ({ books }) => {
  if (!books || books.length === 0) return null;

  const { width: screenWidth } = Dimensions.get("window");
  const BOOK_WIDTH = screenWidth * 0.2;
  const BOOK_HEIGHT = BOOK_WIDTH * 1.35;

  return (
    <ScrollView
      horizontal
      bounces={false}
      showsHorizontalScrollIndicator={false}
      style={styles.scroll}
    >
      {books.map((book, index) => (
        <View key={index} style={styles.imageContainer}>
          <Image
            source={{ uri: book }}
            style={{
              width: BOOK_WIDTH,
              height: BOOK_HEIGHT,
              resizeMode: "cover",
              backgroundColor: GRAY.LIGHT,
            }}
          />
        </View>
      ))}
    </ScrollView>
  );
};

PostBook.propTypes = {
  books: PropTypes.arrayOf(
    PropTypes.shape({
      cover: PropTypes.string.isRequired,
      title: PropTypes.string,
      author: PropTypes.string,
      publisher: PropTypes.string,
    })
  ),
};

const styles = StyleSheet.create({
  scroll: {
    marginTop: 10,
    marginLeft: 50,
  },
  imageContainer: {
    marginRight: 9,
  },
});

export default PostBook;