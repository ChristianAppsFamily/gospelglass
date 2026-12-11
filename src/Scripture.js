import React from 'react';
import { Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Icon } from './Icons';
import { SCRIPTURE_SECTIONS } from './scripture.mjs';

const serif = Platform.OS === 'web' ? 'Georgia, serif' : 'serif';

export function ScriptureQuote({ passage, fontsReady, testID }) {
  return (
    <View style={styles.quote} testID={testID}>
      <Text style={[styles.excerpt, fontsReady && styles.italic]}>“{passage.excerpt}”</Text>
      <Text style={styles.reference}>{passage.reference}</Text>
    </View>
  );
}

export function ScriptureLink({ onPress, label = 'Scripture', testID }) {
  return (
    <Pressable accessibilityRole="button" testID={testID} onPress={onPress}
      style={({ hovered, pressed }) => [styles.link, (hovered || pressed) && styles.linkActive]}>
      <Icon name="book" size={18} />
      <Text style={styles.linkText}>{label}</Text>
    </Pressable>
  );
}

function Passage({ passage, featured = false }) {
  return (
    <View style={[styles.passage, featured && styles.featured]} testID="scripture-passage">
      <Text style={styles.passageReference}>{passage.reference}</Text>
      <Text selectable style={styles.passageText}>{passage.text}</Text>
    </View>
  );
}

export function ScriptureLibrary({ passage, onClose, width, height, fontsReady }) {
  return (
    <Modal transparent onRequestClose={onClose} animationType="none" accessibilityViewIsModal>
      <View style={styles.backdrop}>
        <View style={[styles.reader, { width, height }]} testID="scripture-library">
          <View style={styles.readerHeader}>
            <View style={styles.heading}>
              <Text accessibilityRole="header" style={[styles.readerTitle, fontsReady && styles.display]}>Scripture</Text>
              <Text style={styles.readerNote}>50 passages · World English Bible</Text>
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel="Close Scripture" testID="close-scripture" onPress={onClose}
              style={({ pressed, hovered }) => [styles.close, (pressed || hovered) && styles.linkActive]}>
              <Icon name="close" size={20} />
            </Pressable>
          </View>
          <ScrollView style={styles.readerScroll} contentContainerStyle={styles.readerContent}
            keyboardShouldPersistTaps="handled" testID="scripture-scroll">
            {passage && <Passage passage={passage} featured />}
            {SCRIPTURE_SECTIONS.map((section) => (
              <View key={section.title} style={styles.readerSection}>
                <Text accessibilityRole="header" style={styles.sectionTitle}>{section.title}</Text>
                {section.passages.filter((entry) => entry !== passage).map((entry) => (
                  <Passage key={entry.reference} passage={entry} />
                ))}
              </View>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  quote: { alignItems: 'center', gap: 4 },
  excerpt: { color: '#483a2b', fontFamily: serif, fontStyle: 'italic', textAlign: 'center', fontSize: 15, lineHeight: 18 },
  italic: { fontFamily: 'CormorantItalic', fontStyle: 'normal', fontSize: 19, lineHeight: 20 },
  reference: { letterSpacing: .55, color: '#665339', fontSize: 10, fontWeight: '700' },
  link: { minHeight: 44, paddingHorizontal: 10, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 6, borderRadius: 8 },
  linkActive: { backgroundColor: '#e9d9b9' },
  linkText: { color: '#4c3c2d', fontSize: 13, fontWeight: '700' },
  backdrop: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(47,35,23,.62)' },
  reader: { overflow: 'hidden', borderRadius: 16, borderWidth: 1, borderColor: '#ac9165', backgroundColor: '#f9efd9',
    boxShadow: '0 14px 45px rgba(42,29,17,.28)' },
  readerHeader: { paddingVertical: 13, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#f4e7ca', borderBottomWidth: 1, borderColor: '#cfb78d' },
  heading: { flex: 1, gap: 2 },
  readerTitle: { color: '#352a21', fontFamily: serif, fontSize: 24, lineHeight: 28 },
  display: { fontFamily: 'Cormorant', fontSize: 34, lineHeight: 35 },
  readerNote: { color: '#67543d', fontSize: 12 },
  close: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  readerScroll: { flex: 1 },
  readerContent: { paddingHorizontal: 17, paddingTop: 11, paddingBottom: 21 },
  readerSection: { paddingTop: 9 },
  sectionTitle: { color: '#635039', fontWeight: '700', fontSize: 12, letterSpacing: .3, marginBottom: 2 },
  passage: { gap: 5, paddingVertical: 11, borderBottomWidth: 1, borderColor: '#e2d2b4' },
  featured: { paddingHorizontal: 12, marginBottom: 12, borderRadius: 8, borderWidth: 1, borderColor: '#c9ae7d', backgroundColor: '#f4e5c4' },
  passageReference: { color: '#394433', fontWeight: '700', fontSize: 14 },
  passageText: { color: '#392e24', fontSize: 15, lineHeight: 23 },
});
