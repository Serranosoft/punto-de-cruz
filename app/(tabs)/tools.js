import { fonts } from "../../src/utils/fonts";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LangContext } from '../../src/utils/LangContext';
import { useContext } from 'react';
import AdBanner from '../../src/components/AdBanner';
import { recordEvent } from '../../src/utils/usage-events';

export default function ToolsHub() {
    const insets = useSafeAreaInsets();
    const router = useRouter();
    const { language } = useContext(LangContext);

    const tools = [
        {
            id: 'calc',
            title: language.t('_toolsCalcTitle'),
            description: language.t('_toolsCalcDescription'),
            icon: 'calculator',
            color: '#3498db',
            bg: '#e8f4fd',
            route: '/calculator'
        },
        {
            id: 'conv',
            title: language.t('_toolsConvTitle'),
            description: language.t('_toolsConvDescription'),
            icon: 'image',
            color: '#d35400',
            bg: '#fcf3e8',
            route: '/converter'
        },
        {
            id: 'palettes',
            title: language.locale?.startsWith('es') ? 'Crear paletas' : 'Create palettes',
            description: language.locale?.startsWith('es') ? 'Combina colores para tus bordados.' : 'Combine colors for your stitching.',
            icon: 'color-palette-outline',
            color: '#a04768',
            bg: '#fbf0f5',
            route: '/palette-creator'
        },
        {
            id: 'text_pattern',
            title: language.locale?.startsWith('es') ? 'Nombres y textos' : 'Names and text',
            description: language.locale?.startsWith('es') ? 'Convierte palabras en patrones bordables.' : 'Turn words into stitchable patterns.',
            icon: 'text-outline',
            color: '#4f5f91',
            bg: '#eef0f8',
            route: '/text-pattern'
        },
        {
            id: 'threads',
            title: language.locale?.startsWith('es') ? 'Conversor de hilos' : 'Thread converter',
            description: language.locale?.startsWith('es') ? 'Equivalencias DMC, Anchor, Madeira y Cosmo.' : 'DMC, Anchor, Madeira and Cosmo conversions.',
            icon: 'color-palette',
            color: '#9e493c',
            bg: '#fbe9e3',
            route: '/thread-converter'
        },
        {
            id: 'thread_usage',
            title: language.locale?.startsWith('es') ? 'Calculadora de hilo' : 'Thread calculator',
            description: language.locale?.startsWith('es') ? 'Calcula metros, madejas y coste.' : 'Estimate metres, skeins and cost.',
            icon: 'cut',
            color: '#6e5494',
            bg: '#f0ebf7',
            route: '/thread-usage'
        },
        {
            id: 'stitching_time',
            title: language.locale?.startsWith('es') ? 'Tiempo de bordado' : 'Stitching time',
            description: language.locale?.startsWith('es') ? 'Estima las horas y cuándo terminarás.' : 'Estimate hours and your finish date.',
            icon: 'time-outline',
            color: '#1f7477',
            bg: '#e7f4f2',
            route: '/stitching-time'
        },
        {
            id: 'needle_advisor',
            title: language.locale?.startsWith('es') ? 'Agujas y hebras' : 'Needles and strands',
            description: language.locale?.startsWith('es') ? 'Elige aguja y hebras según tu tela.' : 'Choose a needle and strands for your fabric.',
            icon: 'eyedrop-outline',
            color: '#8c5a36',
            bg: '#f8efe5',
            route: '/needle-advisor'
        },
        {
            id: 'stash',
            title: language.t('_toolsStashTitle'),
            description: language.t('_toolsStashDescription'),
            icon: 'archive',
            color: '#2ecc71',
            bg: '#eafaf1',
            route: '/stash'
        }
    ];
    const toolsById = Object.fromEntries(tools.map(tool => [tool.id, tool]));
    const isSpanish = language.locale?.startsWith('es');
    const sections = [
        {
            id: 'patterns',
            title: isSpanish ? 'Crea tus patrones' : 'Create your patterns',
            toolIds: ['conv', 'palettes', 'text_pattern'],
        },
        {
            id: 'calculators',
            title: isSpanish ? 'Calculadoras' : 'Calculators',
            toolIds: ['calc', 'thread_usage', 'stitching_time'],
        },
        {
            id: 'materials',
            title: isSpanish ? 'Hilos y materiales' : 'Threads and materials',
            toolIds: ['stash', 'threads', 'needle_advisor'],
        },
    ];

    return (
        <View style={styles.container}>
            <View style={[styles.header, { paddingTop: insets.top + 2 }]}>
                <Text style={styles.headerTitle}>{language.t('_toolsTitle')}</Text>
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent}>
                <View style={styles.sections}>
                    {sections.map(section => (
                        <View key={section.id} style={styles.section}>
                            <Text style={styles.sectionTitle}>{section.title}</Text>
                            <View style={styles.grid}>
                                {section.toolIds.map(id => toolsById[id]).filter(Boolean).map(tool => (
                                    <TouchableOpacity
                                        key={tool.id}
                                        style={styles.toolCard}
                                        activeOpacity={0.7}
                                        onPress={() => { recordEvent('tool_used', { tool: tool.id }); if (tool.route) router.push(tool.route); }}
                                    >
                                        <View style={[styles.iconContainer, { backgroundColor: tool.bg }]}>
                                            <Ionicons name={tool.icon} size={28} color={tool.color} />
                                        </View>
                                        <Text style={styles.toolTitle}>{tool.title}</Text>
                                        <Text style={styles.toolDescription}>{tool.description}</Text>

                                        <View style={styles.arrowContainer}>
                                            <Ionicons name="chevron-forward" size={18} color="#ccc" />
                                        </View>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>
                    ))}
                </View>
            </ScrollView>
            <AdBanner placement="tools" />

        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8f9fa'
    },
    header: {
        paddingHorizontal: 20,
        backgroundColor: '#fff',
        paddingBottom: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#f1f1f1',
    },
    headerTitle: {
        fontFamily: fonts.bold,
        fontSize: 22,
        color: '#111',
    },
    scrollContent: {
        padding: 20,
        paddingBottom: 40,
    },
    sections: {
        gap: 24,
    },
    section: {
        gap: 12,
    },
    sectionTitle: {
        fontFamily: fonts.bold,
        fontSize: 14,
        color: '#666',
    },
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        gap: 16,
    },
    toolCard: {
        width: '47.5%',
        backgroundColor: '#fff',
        borderRadius: 20,
        padding: 16,
        paddingBottom: 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 3,
        position: 'relative',
    },
    iconContainer: {
        width: 54,
        height: 54,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 16,
    },
    toolTitle: {
        fontFamily: fonts.bold,
        fontSize: 15,
        color: '#222',
        marginBottom: 8,
    },
    toolDescription: {
        fontFamily: fonts.regular,
        fontSize: 11,
        color: '#777',
        lineHeight: 16,
    },
    arrowContainer: {
        position: 'absolute',
        top: 16,
        right: 16,
    },
});
