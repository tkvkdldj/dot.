//포인트 리스트
import { View, StyleSheet, Text, Pressable, FlatList, ActivityIndicator } from "react-native";
import { fontScale } from "../../fontScale";
import { BLACK, GRAY, WHITE, PRIMARY } from "../../colors";

const symbolMap = {
    '적립': '+',
    '사용': '',
}

const PointList = ({ data, loading }) => {
    return (
        <>
        {loading && (<ActivityIndicator/>)}
        <FlatList
            data={data}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => (
                <View>
                    <View style={{ marginTop: 20, marginBottom: 15, paddingHorizontal: 20, flexDirection: 'row', justifyContent: 'space-between' }}>
                        <View style={{ flexDirection: 'row', gap: 15 }}>
                            <Text style={styles.pointTitle}>{item.date}</Text>
                            <View style={{ flexDirection: 'column', gap: 10 }}>
                                <Text style={styles.pointTitle}>{item.type}</Text>
                                <Text style={styles.pointDetail}>{item.detail}</Text>
                            </View>
                        </View>
                        <Text style={styles.pointNum}>{symbolMap[item.type] + item.point}</Text>
                    </View>
                    <View
                        style={{
                            width: '92%', height: 1,
                            backgroundColor: GRAY.LIGHT,
                            alignSelf: 'center'
                        }}
                    />
                </View>
            )}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{}}
        />
        </>
    );
};

const styles = StyleSheet.create({
    //날짜 및 적립/사용 텍스트
    pointTitle: {
        fontSize: fontScale(16),
        fontWeight: '500',
        color: BLACK
    },
    pointDetail: {
        fontSize: fontScale(15),
        fontWeight: '500',
        color: GRAY.DEFAULT
    },
    pointNum: {
        fontSize: fontScale(40),
        fontWeight: '400',
        color: PRIMARY.DEFAULT
    }
});

export default PointList;