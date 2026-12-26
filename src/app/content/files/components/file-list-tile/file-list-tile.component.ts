import { Component, Input, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import {TranslateService} from "@ngx-translate/core";
import {fileTypes} from "../../../../core/constant/file-types.constant";
import {FileIconComponent} from '../../../../shared/elements/file-icon/file-icon.component';
import {BadgeComponent} from '../../../../shared/elements/badge/badge.component';
import {MatIcon} from '@angular/material/icon';
import {StorageFile} from '@swimresults/angular';

@Component({
    selector: 'sr-file-list-tile',
    templateUrl: './file-list-tile.component.html',
    styleUrls: ['./file-list-tile.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [FileIconComponent, BadgeComponent, MatIcon]
})
export class FileListTileComponent implements OnInit {
    private translateService = inject(TranslateService);


    @Input() file!: StorageFile

    name: string = "";

    getUrl() {
        if (!this.file.existing) return "";
        let url = this.file.url;
        if (!this.file.url) url = "https://download.swimresults.de" + this.file.path;
        return url;
    }

    ngOnInit() {
        if (this.file && this.file.name) {
            this.translateService.get("FILES.FILE_NAMES." + this.file.name.toUpperCase()).subscribe(results => {
                if (results.includes("FILES.FILE_NAMES.")) {
                    this.name = this.file.name ?? '';
                } else {
                    this.name = results;
                }
            })
        }
    }

    clickDownload() {
        if (this.file.url) return;
        this.file.downloads = (this.file.downloads ?? 0) + 1;
    }

    protected readonly fileTypes = fileTypes;
}
