import {isNotFound} from './error.functions';

describe('isNotFound', () => {
    it('knows a missing entry from a failed request', () => {
        expect(isNotFound({message: 'no entry with given meet_id found'})).toBeTrue();
        expect(isNotFound({message: 'server selection error: context deadline exceeded'})).toBeFalse();
        expect(isNotFound(new ProgressEvent('error'))).toBeFalse();
        expect(isNotFound('<html>502 Bad Gateway</html>')).toBeFalse();
        expect(isNotFound(null)).toBeFalse();
    });
});
