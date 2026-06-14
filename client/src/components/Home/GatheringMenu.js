//모임 메뉴
import { View, StyleSheet, Text, Pressable, Dimensions } from "react-native";
import { GRAY } from "../../colors";
import PropTypes from "prop-types";
/* prop으로 넘어오는 아이콘 */
import BookGather from "../../../assets/icons/gather_book.svg";
import SubjectGather from "../../../assets/icons/gather_subject.svg";
import RoutineGather from "../../../assets/icons/gather_time.svg";
import GoodGather from "../../../assets/icons/gather_liked.svg";
import InGather from "../../../assets/icons/gathering_join.svg";
import { fontScale } from "../../fontScale";


//icon : book, subject, routine, good, in
// 아이콘 컴포넌트를 선택하는 함수
const getIconComponent = (iconName) => {
    switch (iconName) {
        case 'book':
            return <BookGather width={20} height={20}/>;
        case 'subject':
            return <SubjectGather width={20} height={20} />;
        case 'routine':
            return <RoutineGather width={20} height={20}/>;
        case 'good':
            return <GoodGather width={20} height={20}/>;
        case 'in':
            return <InGather width={20} height={20}/>;
        default:
            return null; // 일치하는 아이콘이 없을 경우
    }
};

const GatheringMenu = ({ title, icon, onPress }) => {
    const MENU_HEIGHT = Dimensions.get('window').height * 0.045;
    return (
        <Pressable onPress={onPress}>
        <View style={{ alignSelf: 'flex-start', backgroundColor: "#FAFAF7", borderRadius: 30, borderWidth : 1, borderColor : GRAY.LIGHT }}>
            <View style={{
                flexDirection: 'row',
                height : MENU_HEIGHT,
                paddingHorizontal: 12,
                justifyContent: 'center',
                alignItems: 'center',
            }}>
                {getIconComponent(icon)}
                <Text style={{
                    fontSize: fontScale(14),
                    fontWeight: '300',
                    marginLeft: 6,
                }}>{title}</Text>
            </View>
        </View>
        </Pressable>
    );

};

GatheringMenu.propTypes = {
    title: PropTypes.string.isRequired,
    icon: PropTypes.string.isRequired,
    onPress: PropTypes.func,
};

export default GatheringMenu;