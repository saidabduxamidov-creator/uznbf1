export interface NavItem {
  key: string;
  label: string;
  href: string;
}

export interface SearchItem {
  title: string;
  description?: string;
  group: string;
  href: string;
}

export interface HeaderLabels {
  join: string;
  search: string;
  openMenu: string;
  closeMenu: string;
  language: string;
  primary: string;
  federationSubtitle: string;
  home: string;
  searchTitle: string;
  searchPlaceholder: string;
  searchEmpty: string;
  searchHint: string;
  searchClose: string;
}
