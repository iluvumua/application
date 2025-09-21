import { locationsData } from './locations';

/**
 * Get the location label from abbreviation
 */
export const getLocationLabel = (abbreviation?: string) => {
    if (!abbreviation) return "N/A";
    const location = locationsData.find(l => l.abbreviation === abbreviation);
    return location?.localite || abbreviation;
};

/**
 * Get the nature label from nature array
 */
export const getNatureLabel = (nature: string[]) => {
    if (!nature || nature.length === 0) return 'N/A';

    const labels = [];

    // Handle both ID format (A, T, C, D) and full label format
    for (const item of nature) {
        switch (item) {
            case 'A':
            case 'Administratif':
                labels.push('Adm');
                break;
            case 'T':
            case 'Technique':
                labels.push('Tech');
                break;
            case 'C':
            case 'Commercial':
                labels.push('Comm');
                break;
            case 'D':
            case 'Dépôt':
                labels.push('Dépôt');
                break;
            default:
                labels.push(item); // fallback for unknown values
        }
    }

    return labels.join(' + ');
};

/**
 * Get the property badge variant
 */
export const getProprieteBadgeVariant = (propriete: string) => {
    if (propriete.startsWith('Propriété')) return 'default';
    if (propriete.startsWith('Location')) return 'secondary';
    return 'outline';
};
