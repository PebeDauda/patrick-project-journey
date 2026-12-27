import {defineArrayMember, defineField, defineType} from 'sanity'
import {EarthGlobeIcon} from '@sanity/icons/EarthGlobe'

/** En hjemmeside på fanen Hjemmesider. Ét dokument pr. sprog, bundet sammen af `siteId`. */
export const website = defineType({
  name: 'website',
  title: 'Hjemmeside',
  type: 'document',
  icon: EarthGlobeIcon,
  fields: [
    defineField({name: 'locale', title: 'Sprog', type: 'string', options: {list: [{title: 'Dansk', value: 'da'}, {title: 'English', value: 'en'}], layout: 'radio'}, initialValue: 'da', validation: (rule) => rule.required()}),
    defineField({name: 'siteId', title: 'Teknisk ID', type: 'string', description: 'Ens på dansk og engelsk. Eksempel: teamnord.', validation: (rule) => rule.required()}),
    defineField({name: 'index', title: 'Nummer', type: 'string', description: 'Rækkefølgen, tocifret. Eksempel: 01.', validation: (rule) => rule.required()}),
    defineField({name: 'name', title: 'Navn', type: 'string', validation: (rule) => rule.required()}),
    defineField({name: 'state', title: 'Status', type: 'string', options: {list: [{title: 'Live', value: 'live'}, {title: 'Under opbygning', value: 'building'}], layout: 'radio'}, initialValue: 'building', validation: (rule) => rule.required()}),
    defineField({name: 'url', title: 'Adresse', type: 'string', description: 'Fuld adresse med https, eller / for denne side.', validation: (rule) => rule.required()}),
    defineField({name: 'text', title: 'Beskrivelse', type: 'text', rows: 3, validation: (rule) => rule.required()}),
    defineField({name: 'next', title: 'Næste skridt', type: 'string', validation: (rule) => rule.required()}),
    defineField({name: 'linkLabel', title: 'Tekst på knappen', type: 'string', validation: (rule) => rule.required()}),
    defineField({
      name: 'screenshots',
      title: 'Skærmbilleder',
      type: 'array',
      description: 'Fire billeder i formatet 16:10. Tomt felt bruger de indbyggede billeder.',
      of: [defineArrayMember({type: 'image'})],
    }),
  ],
  orderings: [{title: 'Nummer, stigende', name: 'indexAsc', by: [{field: 'index', direction: 'asc'}]}],
  preview: {select: {title: 'name', subtitle: 'locale'}},
})
